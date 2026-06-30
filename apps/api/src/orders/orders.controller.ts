import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CheckoutDto, ShipmentDto } from './dto/orders.dto';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('checkout')
  @Roles(UserRole.buyer)
  checkout(@CurrentUser() user: { id: string }, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(user.id, {
      items: dto.items,
      shippingAddress: dto.shippingAddress as unknown as Record<string, string>,
    });
  }

  @Get('my')
  @Roles(UserRole.buyer)
  getMyOrders(@CurrentUser() user: { id: string }) {
    return this.ordersService.getBuyerOrders(user.id);
  }

  @Get('seller/my')
  @Roles(UserRole.seller)
  getSellerOrders(@CurrentUser() user: { sellerProfile: { id: string } }) {
    return this.ordersService.getSellerOrders(user.sellerProfile.id);
  }

  @Get(':id')
  getOrder(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: string; sellerProfile?: { id: string } },
  ) {
    return this.ordersService.getOrder(
      id,
      user.id,
      user.role,
      user.sellerProfile?.id,
    );
  }

  @Post('seller/sub-orders/:subOrderId/ship')
  @Roles(UserRole.seller)
  ship(
    @CurrentUser() user: { sellerProfile: { id: string } },
    @Param('subOrderId') subOrderId: string,
    @Body() dto: ShipmentDto,
  ) {
    return this.ordersService.shipOrder(user.sellerProfile.id, subOrderId, dto);
  }

  @Post(':id/complete')
  @Roles(UserRole.buyer)
  complete(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.ordersService.completeOrder(id, user.id);
  }
}
