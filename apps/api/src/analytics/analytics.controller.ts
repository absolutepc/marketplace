import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('platform')
  @Roles(UserRole.admin)
  getPlatformSummary(@Query('period') period?: 'month' | 'quarter' | 'year') {
    return this.analyticsService.getPlatformSummary(period || 'month');
  }

  @Get('platform/top-sellers')
  @Roles(UserRole.admin)
  getTopSellers(@Query('period') period?: 'month' | 'quarter' | 'year') {
    return this.analyticsService.getTopSellers(period || 'month');
  }

  @Get('seller/dashboard')
  @Roles(UserRole.seller)
  getSellerDashboard(@CurrentUser() user: { sellerProfile: { id: string } }) {
    return this.analyticsService.getSellerDashboard(user.sellerProfile.id);
  }
}
