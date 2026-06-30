import { Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole, SellerStatus } from '@prisma/client';
import { SellersService } from './sellers.service';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('sellers')
@ApiBearerAuth()
@Controller('sellers')
export class SellersController {
  constructor(private sellersService: SellersService) {}

  @Get('me')
  @Roles(UserRole.seller)
  getMyProfile(@CurrentUser() user: { id: string }) {
    return this.sellersService.getProfile(user.id);
  }

  @Get('me/stock-movements')
  @Roles(UserRole.seller)
  getMyStockMovements(
    @CurrentUser() user: { id: string; sellerProfile: { id: string } },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.sellersService.getStockMovements(
      user.sellerProfile.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
    );
  }

  @Get()
  @Roles(UserRole.admin, UserRole.moderator)
  listAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: SellerStatus,
  ) {
    return this.sellersService.listAll(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
      status,
    );
  }

  @Patch(':id/suspend')
  @Roles(UserRole.admin)
  suspend(@Param('id') id: string) {
    return this.sellersService.suspend(id);
  }

  @Patch(':id/activate')
  @Roles(UserRole.admin)
  activate(@Param('id') id: string) {
    return this.sellersService.activate(id);
  }
}
