import { Controller, Get } from '@nestjs/common';
import { APP_CONSTANTS } from '@hotel/config';

@Controller('health')
export class AppController {
  @Get()
  getHealth() {
    return {
      status: 'ok',
      service: `${APP_CONSTANTS.APP_NAME} API`,
      timestamp: new Date().toISOString(),
    };
  }
}
