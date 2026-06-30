import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ProductStatus, UserRole } from '@prisma/client';
import { containsForbiddenContent } from '@marketplace/shared';
import { PrismaService } from '../prisma/prisma.service';
import { SellersService } from '../sellers/sellers.service';

@Injectable()
export class CatalogService {
  constructor(
    private prisma: PrismaService,
    private sellersService: SellersService,
  ) {}

  async getCategories() {
    return this.prisma.category.findMany({
      where: { parentId: null },
      include: { children: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async listProducts(filters: {
    categoryId?: string;
    search?: string;
    page?: number;
    limit?: number;
    sellerOnly?: boolean;
    sellerId?: string;
    status?: ProductStatus;
  }) {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const where: Record<string, unknown> = {};

    if (filters.sellerOnly && filters.sellerId) {
      where.sellerId = filters.sellerId;
      if (filters.status) where.status = filters.status;
    } else {
      where.status = ProductStatus.published;
    }

    if (filters.categoryId) where.categoryId = filters.categoryId;
    if (filters.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: {
          category: true,
          variants: true,
          images: { orderBy: { sortOrder: 'asc' } },
          seller: { select: { shopName: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getProduct(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
        images: { orderBy: { sortOrder: 'asc' } },
        seller: { select: { shopName: true, id: true } },
      },
    });
    if (!product) throw new NotFoundException('Товар не найден');
    return product;
  }

  async createProduct(
    user: { id: string; sellerProfile: { id: string; status: string } | null },
    data: {
      categoryId: string;
      title: string;
      description: string;
      variants: { sku: string; price: number; stock: number; attributes?: Record<string, string> }[];
    },
  ) {
    this.sellersService.ensureActiveSeller(user.sellerProfile as { status: 'active' | 'pending_payment' | 'suspended' });

    const category = await this.prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new NotFoundException('Категория не найдена');
    if (category.isAdult) throw new BadRequestException('Категория 18+ запрещена');

    if (containsForbiddenContent(data.title) || containsForbiddenContent(data.description)) {
      throw new BadRequestException('Товар содержит запрещённый контент (18+)');
    }

    return this.prisma.product.create({
      data: {
        sellerId: user.sellerProfile!.id,
        categoryId: data.categoryId,
        title: data.title,
        description: data.description,
        status: ProductStatus.draft,
        variants: {
          create: data.variants.map((v) => ({
            sku: v.sku,
            price: v.price,
            stock: v.stock,
            attributes: v.attributes || {},
          })),
        },
      },
      include: { variants: true, images: true, category: true },
    });
  }

  async updateProduct(
    user: { id: string; sellerProfile: { id: string; status: string } | null },
    productId: string,
    data: Partial<{
      categoryId: string;
      title: string;
      description: string;
      variants: { sku: string; price: number; stock: number; attributes?: Record<string, string> }[];
    }>,
  ) {
    this.sellersService.ensureActiveSeller(user.sellerProfile as { status: 'active' | 'pending_payment' | 'suspended' });

    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Товар не найден');
    if (product.sellerId !== user.sellerProfile!.id) throw new ForbiddenException();

    if (data.title && containsForbiddenContent(data.title)) {
      throw new BadRequestException('Название содержит запрещённый контент');
    }
    if (data.description && containsForbiddenContent(data.description)) {
      throw new BadRequestException('Описание содержит запрещённый контент');
    }

    const updated = await this.prisma.product.update({
      where: { id: productId },
      data: {
        title: data.title,
        description: data.description,
        categoryId: data.categoryId,
      },
      include: { variants: true, images: true, category: true },
    });

    if (data.variants) {
      for (const v of data.variants) {
        const existing = await this.prisma.productVariant.findFirst({
          where: { productId, sku: v.sku },
        });
        if (existing) {
          const prevStock = existing.stock;
          await this.prisma.productVariant.update({
            where: { id: existing.id },
            data: { price: v.price, stock: v.stock, attributes: v.attributes || {} },
          });
          if (prevStock !== v.stock) {
            await this.prisma.stockMovement.create({
              data: {
                variantId: existing.id,
                userId: user.id,
                previousStock: prevStock,
                newStock: v.stock,
                reason: 'manual_update',
              },
            });
          }
        } else {
          await this.prisma.productVariant.create({
            data: {
              productId,
              sku: v.sku,
              price: v.price,
              stock: v.stock,
              attributes: v.attributes || {},
            },
          });
        }
      }
    }

    return this.getProduct(productId);
  }

  async submitForModeration(user: { sellerProfile: { id: string; status: string } | null }, productId: string) {
    this.sellersService.ensureActiveSeller(user.sellerProfile as { status: 'active' | 'pending_payment' | 'suspended' });

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { variants: true, images: true },
    });
    if (!product || product.sellerId !== user.sellerProfile!.id) {
      throw new NotFoundException('Товар не найден');
    }
    if (!product.variants.length) throw new BadRequestException('Добавьте хотя бы один вариант');
    if (!product.images.length) throw new BadRequestException('Добавьте хотя бы одно изображение');

    return this.prisma.product.update({
      where: { id: productId },
      data: { status: ProductStatus.moderation },
    });
  }

  async addImage(user: { sellerProfile: { id: string } | null }, productId: string, url: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product || product.sellerId !== user.sellerProfile!.id) {
      throw new NotFoundException('Товар не найден');
    }

    const count = await this.prisma.productImage.count({ where: { productId } });
    return this.prisma.productImage.create({
      data: { productId, url, sortOrder: count },
    });
  }
}
