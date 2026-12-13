import { Body, Controller, Delete, Get, Param, Post, Res, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { Response } from 'express';
import { CurrentUser, type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InvoicesService } from './invoices.service';
import { UploadsService, type UploadFolder } from './uploads.service';

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  constructor(
    private readonly uploadsService: UploadsService,
    private readonly invoicesService: InvoicesService,
  ) {}

  @Post('signed-url')
  createSignedUrl(
    @Body() body: { folder: UploadFolder; mimeType: string; sizeBytes: number },
  ) {
    return this.uploadsService.createSignedUpload(body);
  }

  @Delete(':publicId')
  deleteAsset(@Param('publicId') publicId: string) {
    return this.uploadsService.deleteAsset(publicId);
  }

  @Get('invoices/:bookingId/download')
  async downloadInvoice(
    @CurrentUser() user: AuthenticatedUser,
    @Param('bookingId') bookingId: string,
    @Res() res: Response,
  ) {
    const isAdmin = user.role === UserRole.ADMIN || user.role === UserRole.SUPER_ADMIN;
    const { filename, buffer } = await this.invoicesService.generateBookingInvoicePdf(
      bookingId,
      user.userId,
      isAdmin,
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }
}
