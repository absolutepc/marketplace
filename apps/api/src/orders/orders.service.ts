import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import {
  OrderStatus,
  SubOrderStatus,
  ProductStatus,
  PaymentStatus,
  PaymentType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { FinanceService } from '../finance/finance.service';
import { PaymentsService } from '../payments/payments.service';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private finance: FinanceService,
    private payments: PaymentsService,
  ) {}

  async checkout(
    buyerId: string,
    data: {
      items: { variantId: string; quantity: number }[];
      shippingAddress: Record<string, string>;
    },
  ) {
    if (!data.items.length) throw new BadRequestException('Корзина пуста');

    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: data.items.map((i) => i.variantId) } },
      include: {
        product: {
          include: {
            category: { include: { categoryCommissions: true } },
            seller: true,
          },
        },
      },
    });

    if (variants.length !== data.items.length) {
      throw new BadRequestException('Некоторые товары недоступны');
    }

    const settings = await this.prisma.platformSettings.findFirst({ where: { id: 'default' } });
    const defaultCommission = Number(settings?.defaultCommissionPercent ?? 10);

    let totalAmount = 0;
    const itemDetails: {
      variantId: string;
      sellerId: string;
      quantity: number;
      priceSnapshot: number;
      commissionRate: number;
      commissionAmount: number;
      sellerAmount: number;
      productTitle: string;
    }[] = [];

    for (const item of data.items) {
      const variant = variants.find((v) => v.id === item.variantId)!;
      const product = variant.product;

      if (product.status !== ProductStatus.published) {
        throw new BadRequestException(`Товар "${product.title}" недоступен`);
      }
      if (variant.stock < item.quantity) {
        throw new BadRequestException(`Недостаточно товара "${product.title}"`);
      }

      const price = Number(variant.price);
      const lineTotal = price * item.quantity;
      const commissionRate = Number(
        product.category.categoryCommissions?.[0]?.percent ?? defaultCommission,
      );
      const commissionAmount = (lineTotal * commissionRate) / 100;
      const sellerAmount = lineTotal - commissionAmount;

      totalAmount += lineTotal;
      itemDetails.push({
        variantId: variant.id,
        sellerId: product.sellerId,
        quantity: item.quantity,
        priceSnapshot: price,
        commissionRate,
        commissionAmount,
        sellerAmount,
        productTitle: product.title,
      });
    }

    const order = await this.prisma.order.create({
      data: {
        buyerId,
        status: OrderStatus.created,
        totalAmount,
        shippingAddress: data.shippingAddress as Record<string, string>,
        statusHistory: { create: { status: OrderStatus.created } },
      },
    });

    const sellerGroups = new Map<string, typeof itemDetails>();
    for (const item of itemDetails) {
      const group = sellerGroups.get(item.sellerId) || [];
      group.push(item);
      sellerGroups.set(item.sellerId, group);
    }

    for (const [sellerId, items] of sellerGroups) {
      const subOrder = await this.prisma.subOrder.create({
        data: { orderId: order.id, sellerId, status: SubOrderStatus.created },
      });

      for (const item of items) {
        await this.prisma.orderItem.create({
          data: {
            orderId: order.id,
            subOrderId: subOrder.id,
            variantId: item.variantId,
            sellerId: item.sellerId,
            quantity: item.quantity,
            priceSnapshot: item.priceSnapshot,
            commissionRateSnapshot: item.commissionRate,
            commissionAmount: item.commissionAmount,
            sellerAmount: item.sellerAmount,
            productTitle: item.productTitle,
          },
        });
      }
    }

    const payment = await this.payments.createPayment({
      orderId: order.id,
      amount: totalAmount,
      type: PaymentType.order,
    });

    return {
      orderId: order.id,
      totalAmount,
      paymentId: payment.id,
      paymentUrl: payment.paymentUrl,
    };
  }

  async handlePaymentSuccess(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
        subOrders: true,
      },
    });
    if (!order || order.status !== OrderStatus.created) return;

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.paid },
      });
      await tx.orderStatusHistory.create({
        data: { orderId, status: OrderStatus.paid, note: 'Оплата получена' },
      });

      for (const sub of order.subOrders) {
        await tx.subOrder.update({
          where: { id: sub.id },
          data: { status: SubOrderStatus.processing },
        });
      }

      for (const item of order.items) {
        const variant = await tx.productVariant.findUnique({ where: { id: item.variantId } });
        const seller = await tx.sellerProfile.findUnique({ where: { id: item.sellerId } });
        if (variant) {
          const prevStock = variant.stock;
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
          await tx.stockMovement.create({
            data: {
              variantId: item.variantId,
              userId: seller!.userId,
              previousStock: prevStock,
              newStock: prevStock - item.quantity,
              reason: 'order_sale',
              orderId,
            },
          });
        }

        await this.finance.creditPending(
          tx,
          item.sellerId,
          orderId,
          Number(item.sellerAmount),
          Number(item.commissionAmount),
        );

        await this.finance.updateDailyStats(
          new Date(),
          item.sellerId,
          Number(item.priceSnapshot) * item.quantity,
          Number(item.commissionAmount),
        );
      }

      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.processing },
      });
    });

    const totalCommission = order.items.reduce((s, i) => s + Number(i.commissionAmount), 0);
    const totalGmv = order.items.reduce(
      (s, i) => s + Number(i.priceSnapshot) * i.quantity,
      0,
    );
    await this.finance.updateDailyStats(new Date(), null, totalGmv, totalCommission);
  }

  async getBuyerOrders(buyerId: string) {
    return this.prisma.order.findMany({
      where: { buyerId },
      include: {
        subOrders: {
          include: {
            items: true,
            shipment: true,
            seller: { select: { shopName: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSellerOrders(sellerId: string) {
    return this.prisma.subOrder.findMany({
      where: { sellerId },
      include: {
        order: { select: { id: true, shippingAddress: true, createdAt: true, buyerId: true } },
        items: true,
        shipment: true,
      },
      orderBy: { order: { createdAt: 'desc' } },
    });
  }

  async getOrder(orderId: string, userId: string, role: string, sellerId?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        subOrders: {
          include: { items: true, shipment: true, seller: { select: { shopName: true } } },
        },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!order) throw new NotFoundException('Заказ не найден');

    if (role === 'buyer' && order.buyerId !== userId) throw new ForbiddenException();
    if (role === 'seller' && sellerId) {
      const hasAccess = order.subOrders.some((s) => s.sellerId === sellerId);
      if (!hasAccess) throw new ForbiddenException();
    }

    return order;
  }

  async shipOrder(
    sellerId: string,
    subOrderId: string,
    data: { trackingNumber: string; carrier: string },
  ) {
    const subOrder = await this.prisma.subOrder.findUnique({
      where: { id: subOrderId },
      include: { order: true },
    });
    if (!subOrder || subOrder.sellerId !== sellerId) {
      throw new NotFoundException('Заказ не найден');
    }
    if (subOrder.status !== SubOrderStatus.processing && subOrder.status !== SubOrderStatus.paid) {
      throw new BadRequestException('Заказ нельзя отправить в текущем статусе');
    }

    await this.prisma.$transaction([
      this.prisma.subOrder.update({
        where: { id: subOrderId },
        data: { status: SubOrderStatus.shipped },
      }),
      this.prisma.shipment.create({
        data: {
          subOrderId,
          sellerId,
          trackingNumber: data.trackingNumber,
          carrier: data.carrier,
        },
      }),
      this.prisma.order.update({
        where: { id: subOrder.orderId },
        data: { status: OrderStatus.shipped },
      }),
      this.prisma.orderStatusHistory.create({
        data: {
          orderId: subOrder.orderId,
          status: OrderStatus.shipped,
          note: `Отправлено продавцом, трек: ${data.trackingNumber}`,
        },
      }),
    ]);

    return { success: true };
  }

  async completeOrder(orderId: string, buyerId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { subOrders: true, items: true },
    });
    if (!order || order.buyerId !== buyerId) throw new NotFoundException();
    if (order.status !== OrderStatus.shipped && order.status !== OrderStatus.delivered) {
      throw new BadRequestException('Заказ нельзя завершить');
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.completed },
      });
      await tx.orderStatusHistory.create({
        data: { orderId, status: OrderStatus.completed, note: 'Покупатель подтвердил получение' },
      });

      for (const sub of order.subOrders) {
        await tx.subOrder.update({
          where: { id: sub.id },
          data: { status: SubOrderStatus.completed },
        });
      }

      const sellerTotals = new Map<string, number>();
      for (const item of order.items) {
        sellerTotals.set(
          item.sellerId,
          (sellerTotals.get(item.sellerId) || 0) + Number(item.sellerAmount),
        );
      }

      for (const [sellerId, amount] of sellerTotals) {
        await this.finance.releaseToAvailable(tx, sellerId, amount, orderId);
      }
    });

    return { success: true };
  }
}
