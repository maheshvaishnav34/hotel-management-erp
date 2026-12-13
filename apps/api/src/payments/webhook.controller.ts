import { Body, Controller, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { PaymentsService } from './payments.service';

@Controller('webhooks/razorpay')
export class WebhookController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  handleRazorpayWebhook(
    @Headers('x-razorpay-signature') signature = '',
    @Body() body: {
      event: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string } } };
    },
  ) {
    return this.paymentsService.handleWebhook(JSON.stringify(body), signature, body);
  }
}
