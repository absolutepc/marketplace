import { Controller, Get, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { IsNumber, IsOptional, Min, Max } from 'class-validator';
import { AdminService } from './admin.service';
import { Roles } from '../common/decorators';

class UpdateSettingsDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  registrationFee?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  defaultCommissionPercent?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  autoCompleteDays?: number;
}

class UpdateCommissionDto {
  @IsNumber()
  @Min(0)
  @Max(100)
  percent!: number;
}

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(UserRole.admin)
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('settings')
  getSettings() {
    return this.adminService.getSettings();
  }

  @Patch('settings')
  updateSettings(@Body() dto: UpdateSettingsDto) {
    return this.adminService.updateSettings(dto);
  }

  @Patch('categories/:id/commission')
  updateCommission(@Param('id') id: string, @Body() dto: UpdateCommissionDto) {
    return this.adminService.updateCategoryCommission(id, dto.percent);
  }
}
