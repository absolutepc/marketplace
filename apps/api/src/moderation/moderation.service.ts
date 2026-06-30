import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { ProductStatus } from '@prisma/client';
import { containsForbiddenContent } from '@marketplace/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ModerationService {
  constructor(private prisma: PrismaService) {}

  async getQueue(page = 1, limit = 20) {
    const where = { status: ProductStatus.moderation };
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          variants: true,
          images: true,
          seller: { select: { shopName: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { updatedAt: 'asc' },
      }),
      this.prisma.product.count({ where }),
    ]);
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async approve(productId: string, moderatorId: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Товар не найден');
    if (product.status !== ProductStatus.moderation) {
      throw new BadRequestException('Товар не на модерации');
    }

    if (containsForbiddenContent(product.title) || containsForbiddenContent(product.description)) {
      throw new BadRequestException('Товар содержит запрещённый контент');
    }

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: productId },
        data: { status: ProductStatus.published },
      }),
      this.prisma.moderationLog.create({
        data: { productId, moderatorId, action: 'approved' },
      }),
    ]);

    return { success: true, status: ProductStatus.published };
  }

  async reject(productId: string, moderatorId: string, reason: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Товар не найден');
    if (product.status !== ProductStatus.moderation) {
      throw new BadRequestException('Товар не на модерации');
    }

    await this.prisma.$transaction([
      this.prisma.product.update({
        where: { id: productId },
        data: { status: ProductStatus.rejected },
      }),
      this.prisma.moderationLog.create({
        data: { productId, moderatorId, action: 'rejected', reason },
      }),
    ]);

    return { success: true, status: ProductStatus.rejected, reason };
  }
}
