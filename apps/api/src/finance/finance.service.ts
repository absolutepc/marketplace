import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async getSellerBalance(sellerId: string) {
    const balance = await this.prisma.sellerBalance.findUnique({ where: { sellerId } });
    return balance || { available: 0, pending: 0, totalEarned: 0 };
  }

  async getLedger(sellerId: string, page = 1, limit = 50) {
    const [data, total] = await Promise.all([
      this.prisma.ledgerEntry.findMany({
        where: { sellerId },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.ledgerEntry.count({ where: { sellerId } }),
    ]);
    return { data, total, page, limit };
  }

  async creditPending(
    tx: Prisma.TransactionClient,
    sellerId: string,
    orderId: string,
    sellerAmount: number,
    commissionAmount: number,
  ) {
    await tx.sellerBalance.upsert({
      where: { sellerId },
      create: { sellerId, pending: sellerAmount, totalEarned: sellerAmount },
      update: {
        pending: { increment: sellerAmount },
        totalEarned: { increment: sellerAmount },
      },
    });

    await tx.ledgerEntry.create({
      data: {
        sellerId,
        type: 'sale',
        amount: sellerAmount,
        description: `Продажа по заказу ${orderId}`,
        orderId,
      },
    });

    await tx.ledgerEntry.create({
      data: {
        sellerId,
        type: 'commission',
        amount: -commissionAmount,
        description: `Комиссия по заказу ${orderId}`,
        orderId,
      },
    });
  }

  async releaseToAvailable(tx: Prisma.TransactionClient, sellerId: string, amount: number, orderId: string) {
    await tx.sellerBalance.update({
      where: { sellerId },
      data: {
        pending: { decrement: amount },
        available: { increment: amount },
      },
    });

    await tx.ledgerEntry.create({
      data: {
        sellerId,
        type: 'sale',
        amount: 0,
        description: `Средства доступны для вывода (заказ ${orderId})`,
        orderId,
      },
    });
  }

  async recordRegistrationFee(sellerId: string, amount: number) {
    await this.prisma.ledgerEntry.create({
      data: {
        sellerId,
        type: 'registration_fee',
        amount,
        description: 'Оплата регистрации продавца',
      },
    });
  }

  async updateDailyStats(date: Date, sellerId: string | null, gmv: number, commission: number, registrationFee = 0) {
    const dateOnly = new Date(date.toISOString().split('T')[0]);
    const existing = await this.prisma.dailySalesStat.findFirst({
      where: { date: dateOnly, sellerId },
    });

    if (existing) {
      return this.prisma.dailySalesStat.update({
        where: { id: existing.id },
        data: {
          ordersCount: { increment: 1 },
          gmv: { increment: gmv },
          platformCommission: { increment: commission },
          registrationFees: { increment: registrationFee },
        },
      });
    }

    return this.prisma.dailySalesStat.create({
      data: {
        date: dateOnly,
        sellerId,
        ordersCount: 1,
        gmv,
        platformCommission: commission,
        registrationFees: registrationFee,
      },
    });
  }
}
