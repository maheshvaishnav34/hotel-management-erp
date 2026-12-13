import { Module } from '@nestjs/common';
import { InvoicesService } from './invoices.service';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './uploads.service';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, InvoicesService],
  exports: [UploadsService, InvoicesService],
})
export class UploadsModule {}
