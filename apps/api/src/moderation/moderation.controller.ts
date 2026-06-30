import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsString, MinLength } from 'class-validator';
import { ModerationService } from './moderation.service';
import { Roles } from '../common/decorators';
import { CurrentUser } from '../common/current-user.decorator';

class RejectDto {
  @IsString()
  @MinLength(3)
  reason!: string;
}

@ApiTags('moderation')
@ApiBearerAuth()
@Controller('moderation')
@Roles(UserRole.moderator, UserRole.admin)
export class ModerationController {
  constructor(private moderationService: ModerationService) {}

  @Get('queue')
  getQueue(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.moderationService.getQueue(
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }

  @Post(':productId/approve')
  approve(@Param('productId') productId: string, @CurrentUser() user: { id: string }) {
    return this.moderationService.approve(productId, user.id);
  }

  @Post(':productId/reject')
  reject(
    @Param('productId') productId: string,
    @CurrentUser() user: { id: string },
    @Body() dto: RejectDto,
  ) {
    return this.moderationService.reject(productId, user.id, dto.reason);
  }
}
