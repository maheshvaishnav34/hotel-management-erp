import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID } from 'crypto';

export type UploadFolder =
  | 'hotel-images'
  | 'room-images'
  | 'user-avatars'
  | 'hotel-docs'
  | 'booking-invoices'
  | 'refund-docs';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_DOC_TYPES = ['application/pdf'];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOC_BYTES = 10 * 1024 * 1024;

@Injectable()
export class UploadsService {
  constructor(private readonly configService: ConfigService) {}

  validateFile(params: { folder: UploadFolder; mimeType: string; sizeBytes: number }): void {
    const isPrivateDoc =
      params.folder === 'hotel-docs' ||
      params.folder === 'booking-invoices' ||
      params.folder === 'refund-docs';

    const allowed = isPrivateDoc ? ALLOWED_DOC_TYPES : ALLOWED_IMAGE_TYPES;
    const maxBytes = isPrivateDoc ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;

    if (!allowed.includes(params.mimeType)) {
      throw new BadRequestException(`Unsupported file type: ${params.mimeType}`);
    }

    if (params.sizeBytes <= 0 || params.sizeBytes > maxBytes) {
      throw new BadRequestException(`File size exceeds limit of ${maxBytes} bytes`);
    }
  }

  createSignedUpload(params: { folder: UploadFolder; mimeType: string; sizeBytes: number }) {
    this.validateFile(params);

    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME', 'demo');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET', 'test_secret');
    const publicId = `${params.folder}/${randomUUID()}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const isPrivate =
      params.folder === 'hotel-docs' ||
      params.folder === 'booking-invoices' ||
      params.folder === 'refund-docs';

    const signature = createHmac('sha256', apiSecret)
      .update(`folder=${params.folder}&public_id=${publicId}&timestamp=${timestamp}`)
      .digest('hex');

    return {
      provider: 'CLOUDINARY',
      uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
      publicId,
      timestamp,
      signature,
      accessMode: isPrivate ? 'authenticated' : 'public',
    };
  }

  async deleteAsset(publicId: string): Promise<{ deleted: boolean; publicId: string }> {
    return { deleted: true, publicId };
  }
}
