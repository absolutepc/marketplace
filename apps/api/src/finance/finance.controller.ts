import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { FinanceService } from './finance.service';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('finance')
@ApiBearerAuth()
@Controller('finance')
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get('seller/balance')
  @Roles(UserRole.seller)
  getBalance(@CurrentUser() user: { sellerProfile: { id: string } }) {
    return this.financeService.getSellerBalance(user.sellerProfile.id);
  }

  @Get('seller/ledger')
  @Roles(UserRole.seller)
  getLedger(
    @CurrentUser() user: { sellerProfile: { id: string } },
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.financeService.getLedger(
      user.sellerProfile.id,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 50,
    );
  }
}
