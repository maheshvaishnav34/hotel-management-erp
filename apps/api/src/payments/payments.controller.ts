import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CurrentUser, type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentsService } from './payments.service';
import { RefundService } from './refund.service';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly refundService: RefundService,
  ) {}

  @Post('orders')
  createOrder(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: { bookingId: string },
  ) {
    return this.paymentsService.createOrder(user.userId, body.bookingId);
  }

  @Post('verify')
  verifyPayment(
    @Body() body: { orderId: string; paymentId: string; signature: string },
  ) {
    return this.paymentsService.verifyPayment(body);
  }

  @Post('refunds')
  createRefund(
    @Body() body: { paymentId: string; amount?: number; reason?: string },
  ) {
    return this.refundService.createRefund(body);
  }

  @Get('history')
  getHistory(@CurrentUser() user: AuthenticatedUser) {
    return this.paymentsService.getHistory(user.userId);
  }
}
