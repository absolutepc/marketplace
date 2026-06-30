import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { SellerStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SellersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const profile = await this.prisma.sellerProfile.findUnique({
      where: { userId },
      include: { user: { select: { email: true, phone: true } }, balance: true },
    });
    if (!profile) throw new NotFoundException('Профиль продавца не найден');
    return profile;
  }

  async listAll(page = 1, limit = 20, status?: SellerStatus) {
    const where = status ? { status } : {};
    const [data, total] = await Promise.all([
      this.prisma.sellerProfile.findMany({
        where,
        include: { user: { select: { email: true, phone: true } }, balance: true },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.sellerProfile.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async suspend(sellerId: string) {
    return this.prisma.sellerProfile.update({
      where: { id: sellerId },
      data: { status: SellerStatus.suspended },
    });
  }

  async activate(sellerId: string) {
    return this.prisma.sellerProfile.update({
      where: { id: sellerId },
      data: { status: SellerStatus.active },
    });
  }

  async getStockMovements(sellerId: string, page = 1, limit = 50) {
    const variants = await this.prisma.productVariant.findMany({
      where: { product: { sellerId } },
      select: { id: true },
    });
    const variantIds = variants.map((v) => v.id);

    const [data, total] = await Promise.all([
      this.prisma.stockMovement.findMany({
        where: { variantId: { in: variantIds } },
        include: {
          variant: { include: { product: { select: { title: true } } } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.stockMovement.count({ where: { variantId: { in: variantIds } } }),
    ]);

    return {
      data: data.map((m) => ({
        id: m.id,
        variantId: m.variantId,
        productTitle: m.variant.product.title,
        previousStock: m.previousStock,
        newStock: m.newStock,
        reason: m.reason,
        createdAt: m.createdAt,
      })),
      total,
      page,
      limit,
    };
  }

  ensureActiveSeller(profile: { status: SellerStatus } | null) {
    if (!profile) throw new NotFoundException('Профиль продавца не найден');
    if (profile.status === SellerStatus.pending_payment) {
      throw new ForbiddenException('Оплатите регистрацию для доступа к функциям продавца');
    }
    if (profile.status === SellerStatus.suspended) {
      throw new ForbiddenException('Аккаунт продавца заблокирован');
    }
  }
}
