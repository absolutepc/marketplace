import { Injectable, NotFoundException, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentStatus, PaymentType, SellerStatus } from '@prisma/client';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { FinanceService } from '../finance/finance.service';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private finance: FinanceService,
    @Inject(forwardRef(() => OrdersService))
    private ordersService: OrdersService,
  ) {}

  async createPayment(data: {
    orderId?: string;
    amount: number;
    type: PaymentType;
    sellerId?: string;
    idempotencyKey?: string;
  }) {
    const payment = await this.prisma.payment.create({
      data: {
        orderId: data.orderId,
        amount: data.amount,
        type: data.type,
        status: PaymentStatus.pending,
        idempotencyKey: data.idempotencyKey || randomUUID(),
        externalPaymentId: `mock_${randomUUID()}`,
      },
    });

    const baseUrl = this.config.get('API_URL', 'http://localhost:3001');
    const paymentUrl = `${baseUrl}/v1/payments/mock/confirm/${payment.id}`;

    return { ...payment, paymentUrl };
  }

  async createSellerRegistrationPayment(sellerId: string) {
    const seller = await this.prisma.sellerProfile.findUnique({ where: { id: sellerId } });
    if (!seller) throw new NotFoundException('Продавец не найден');
    if (seller.status === SellerStatus.active) {
      throw new BadRequestException('Регистрация уже оплачена');
    }

    const settings = await this.prisma.platformSettings.findFirst({ where: { id: 'default' } });
    const amount = Number(settings?.registrationFee ?? 5000);

    const existing = await this.prisma.sellerRegistrationPayment.findFirst({
      where: { sellerId, status: PaymentStatus.pending },
    });
    if (existing) {
      const baseUrl = this.config.get('API_URL', 'http://localhost:3001');
      return {
        paymentId: existing.id,
        amount: Number(existing.amount),
        paymentUrl: `${baseUrl}/v1/payments/mock/registration/${existing.id}`,
      };
    }

    const payment = await this.prisma.sellerRegistrationPayment.create({
      data: {
        sellerId,
        amount,
        status: PaymentStatus.pending,
        externalPaymentId: `mock_reg_${randomUUID()}`,
      },
    });

    const baseUrl = this.config.get('API_URL', 'http://localhost:3001');
    return {
      paymentId: payment.id,
      amount,
      paymentUrl: `${baseUrl}/v1/payments/mock/registration/${payment.id}`,
    };
  }

  async confirmMockOrderPayment(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } });
    if (!payment) throw new NotFoundException('Платёж не найден');
    if (payment.status === PaymentStatus.succeeded) {
      return { success: true, alreadyPaid: true };
    }

    await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentStatus.succeeded },
    });

    if (payment.orderId) {
      await this.ordersService.handlePaymentSuccess(payment.orderId);
    }

    return { success: true };
  }

  async confirmMockRegistrationPayment(paymentId: string) {
    const payment = await this.prisma.sellerRegistrationPayment.findUnique({
      where: { id: paymentId },
      include: { seller: true },
    });
    if (!payment) throw new NotFoundException('Платёж не найден');
    if (payment.status === PaymentStatus.succeeded) {
      return { success: true, alreadyPaid: true };
    }

    await this.prisma.$transaction([
      this.prisma.sellerRegistrationPayment.update({
        where: { id: paymentId },
        data: { status: PaymentStatus.succeeded },
      }),
      this.prisma.sellerProfile.update({
        where: { id: payment.sellerId },
        data: { status: SellerStatus.active, registeredAt: new Date() },
      }),
    ]);

    await this.finance.recordRegistrationFee(payment.sellerId, Number(payment.amount));
    await this.finance.updateDailyStats(new Date(), null, 0, 0, Number(payment.amount));

    return { success: true, sellerStatus: SellerStatus.active };
  }

  async handleYooKassaWebhook(payload: { event: string; object: { id: string; status: string; metadata?: Record<string, string> } }) {
    if (payload.object.status !== 'succeeded') return { received: true };

    const metadata = payload.object.metadata || {};
    if (metadata.type === 'order' && metadata.orderId) {
      const payment = await this.prisma.payment.findFirst({
        where: { orderId: metadata.orderId, status: PaymentStatus.pending },
      });
      if (payment) {
        await this.prisma.payment.update({
          where: { id: payment.id },
          data: { status: PaymentStatus.succeeded, externalPaymentId: payload.object.id },
        });
        await this.ordersService.handlePaymentSuccess(metadata.orderId);
      }
    }

    if (metadata.type === 'registration' && metadata.paymentId) {
      await this.confirmMockRegistrationPayment(metadata.paymentId);
    }

    return { received: true };
  }
}
