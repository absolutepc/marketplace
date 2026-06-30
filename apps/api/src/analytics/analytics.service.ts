import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type Period = 'month' | 'quarter' | 'year';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  private getDateRange(period: Period): { from: Date; to: Date } {
    const to = new Date();
    const from = new Date();

    if (period === 'month') {
      from.setMonth(from.getMonth() - 1);
    } else if (period === 'quarter') {
      from.setMonth(from.getMonth() - 3);
    } else {
      from.setFullYear(from.getFullYear() - 1);
    }

    return { from, to };
  }

  async getPlatformSummary(period: Period = 'month') {
    const { from, to } = this.getDateRange(period);

    const [sellersCount, stats, ordersCount] = await Promise.all([
      this.prisma.sellerProfile.count({ where: { status: 'active' } }),
      this.prisma.dailySalesStat.aggregate({
        where: {
          date: { gte: from, lte: to },
          sellerId: null,
        },
        _sum: {
          gmv: true,
          platformCommission: true,
          registrationFees: true,
          ordersCount: true,
        },
      }),
      this.prisma.order.count({
        where: {
          createdAt: { gte: from, lte: to },
          status: { notIn: ['created', 'cancelled'] },
        },
      }),
    ]);

    const gmv = Number(stats._sum.gmv ?? 0);
    const commissionRevenue = Number(stats._sum.platformCommission ?? 0);
    const registrationRevenue = Number(stats._sum.registrationFees ?? 0);
    const platformProfit = commissionRevenue + registrationRevenue;

    return {
      period,
      sellersCount,
      ordersCount,
      gmv,
      platformProfit,
      registrationRevenue,
      commissionRevenue,
      averageOrderValue: ordersCount > 0 ? gmv / ordersCount : 0,
    };
  }

  async getTopSellers(period: Period = 'month', limit = 10) {
    const { from, to } = this.getDateRange(period);

    const stats = await this.prisma.dailySalesStat.groupBy({
      by: ['sellerId'],
      where: {
        date: { gte: from, lte: to },
        sellerId: { not: null },
      },
      _sum: { gmv: true, ordersCount: true },
      orderBy: { _sum: { gmv: 'desc' } },
      take: limit,
    });

    const sellerIds = stats.map((s) => s.sellerId!).filter(Boolean);
    const sellers = await this.prisma.sellerProfile.findMany({
      where: { id: { in: sellerIds } },
      select: { id: true, shopName: true },
    });

    return stats.map((s) => ({
      seller: sellers.find((sel) => sel.id === s.sellerId),
      gmv: Number(s._sum.gmv ?? 0),
      ordersCount: s._sum.ordersCount ?? 0,
    }));
  }

  async getSellerDashboard(sellerId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrders, balance, pendingModeration, recentOrders] = await Promise.all([
      this.prisma.subOrder.count({
        where: { sellerId, order: { createdAt: { gte: today } } },
      }),
      this.prisma.sellerBalance.findUnique({ where: { sellerId } }),
      this.prisma.product.count({
        where: { sellerId, status: 'moderation' },
      }),
      this.prisma.subOrder.findMany({
        where: { sellerId },
        take: 5,
        orderBy: { order: { createdAt: 'desc' } },
        include: { items: true, order: { select: { createdAt: true } } },
      }),
    ]);

    return {
      ordersToday: todayOrders,
      balance: balance || { available: 0, pending: 0, totalEarned: 0 },
      pendingModeration,
      recentOrders,
    };
  }
}
