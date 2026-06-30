import { Controller, Get, Post, Patch, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole, ProductStatus } from '@prisma/client';
import { CatalogService } from './catalog.service';
import { CreateProductDto, UpdateProductDto } from './dto/catalog.dto';
import { Public, Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  @Public()
  @Get('categories')
  getCategories() {
    return this.catalogService.getCategories();
  }

  @Public()
  @Get('products')
  listProducts(
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.catalogService.listProducts({
      categoryId,
      search,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 20,
    });
  }

  @Public()
  @Get('products/:id')
  getProduct(@Param('id') id: string) {
    return this.catalogService.getProduct(id);
  }

  @ApiBearerAuth()
  @Get('seller/products')
  @Roles(UserRole.seller)
  listMyProducts(
    @CurrentUser() user: { sellerProfile: { id: string } },
    @Query('status') status?: ProductStatus,
    @Query('page') page?: string,
  ) {
    return this.catalogService.listProducts({
      sellerOnly: true,
      sellerId: user.sellerProfile.id,
      status,
      page: page ? parseInt(page) : 1,
    });
  }

  @ApiBearerAuth()
  @Post('seller/products')
  @Roles(UserRole.seller)
  createProduct(@CurrentUser() user: { id: string; sellerProfile: { id: string; status: string } | null }, @Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(user, dto);
  }

  @ApiBearerAuth()
  @Patch('seller/products/:id')
  @Roles(UserRole.seller)
  updateProduct(
    @CurrentUser() user: { id: string; sellerProfile: { id: string; status: string } | null },
    @Param('id') id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.catalogService.updateProduct(user, id, dto);
  }

  @ApiBearerAuth()
  @Post('seller/products/:id/submit')
  @Roles(UserRole.seller)
  submitForModeration(
    @CurrentUser() user: { sellerProfile: { id: string; status: string } | null },
    @Param('id') id: string,
  ) {
    return this.catalogService.submitForModeration(user, id);
  }
}
