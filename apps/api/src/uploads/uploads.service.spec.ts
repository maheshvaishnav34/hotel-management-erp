import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InvoicesService } from './invoices.service';
import { UploadsService } from './uploads.service';
import type { PrismaService } from '../common/prisma/prisma.service';

describe('UploadsService & InvoicesService', () => {
  const mockConfig = {
    get: jest.fn((_k: string, def: string) => def),
  };
  const uploadsService = new UploadsService(mockConfig as unknown as ConfigService);

  const mockPrisma = {
    booking: { findUnique: jest.fn() },
  };
  const invoicesService = new InvoicesService(mockPrisma as unknown as PrismaService);

  beforeEach(() => jest.clearAllMocks());

  it('generates signed upload URL for valid hotel image', () => {
    const res = uploadsService.createSignedUpload({
      folder: 'hotel-images',
      mimeType: 'image/jpeg',
      sizeBytes: 1024 * 500,
    });
    expect(res.accessMode).toBe('public');
    expect(res.signature).toBeDefined();
  });

  it('marks private documents as authenticated', () => {
    const res = uploadsService.createSignedUpload({
      folder: 'hotel-docs',
      mimeType: 'application/pdf',
      sizeBytes: 1024 * 200,
    });
    expect(res.accessMode).toBe('authenticated');
  });

  it('rejects oversized or invalid file types', () => {
    expect(() =>
      uploadsService.createSignedUpload({
        folder: 'hotel-images',
        mimeType: 'application/pdf',
        sizeBytes: 1000,
      }),
    ).toThrow(BadRequestException);
  });

  it('blocks unauthorized user from downloading another user invoice', async () => {
    mockPrisma.booking.findUnique.mockResolvedValue({
      id: 'bkg-1',
      userId: 'usr-1',
      bookingRef: 'STY-111',
      user: { fullName: 'Aarav', email: 'a@example.com' },
      hotel: { name: 'Grand Azure', address: 'Goa', city: 'Goa' },
      payments: [],
    });

    await expect(
      invoicesService.generateBookingInvoicePdf('bkg-1', 'usr-2', false),
    ).rejects.toThrow(ForbiddenException);
  });
});
