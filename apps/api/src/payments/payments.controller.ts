import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { Public, Roles } from '../common/decorators';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '../common/current-user.decorator';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @Get('seller/registration')
  @Roles(UserRole.seller)
  createRegistrationPayment(@CurrentUser() user: { sellerProfile: { id: string } }) {
    return this.paymentsService.createSellerRegistrationPayment(user.sellerProfile.id);
  }

  @Public()
  @Get('mock/confirm/:paymentId')
  confirmOrderPayment(@Param('paymentId') paymentId: string) {
    return this.paymentsService.confirmMockOrderPayment(paymentId);
  }

  @Public()
  @Get('mock/registration/:paymentId')
  confirmRegistrationPayment(@Param('paymentId') paymentId: string) {
    return this.paymentsService.confirmMockRegistrationPayment(paymentId);
  }

  @Public()
  @Post('webhook/yookassa')
  yookassaWebhook(@Body() payload: { event: string; object: { id: string; status: string; metadata?: Record<string, string> } }) {
    return this.paymentsService.handleYooKassaWebhook(payload);
  }
}
