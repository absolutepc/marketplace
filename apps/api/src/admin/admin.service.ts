import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getSettings() {
    return this.prisma.platformSettings.findFirst({ where: { id: 'default' } });
  }

  async updateSettings(data: { registrationFee?: number; defaultCommissionPercent?: number; autoCompleteDays?: number }) {
    return this.prisma.platformSettings.upsert({
      where: { id: 'default' },
      update: data,
      create: {
        id: 'default',
        registrationFee: data.registrationFee ?? 5000,
        defaultCommissionPercent: data.defaultCommissionPercent ?? 10,
        autoCompleteDays: data.autoCompleteDays ?? 14,
      },
    });
  }

  async updateCategoryCommission(categoryId: string, percent: number) {
    const category = await this.prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) throw new NotFoundException('Категория не найдена');

    return this.prisma.categoryCommission.upsert({
      where: { categoryId },
      update: { percent },
      create: { categoryId, percent },
    });
  }

  async getOverview() {
    const [sellersTotal, sellersActive, productsPublished, ordersTotal] = await Promise.all([
      this.prisma.sellerProfile.count(),
      this.prisma.sellerProfile.count({ where: { status: 'active' } }),
      this.prisma.product.count({ where: { status: 'published' } }),
      this.prisma.order.count({ where: { status: { not: 'created' } } }),
    ]);

    return { sellersTotal, sellersActive, productsPublished, ordersTotal };
  }
}
