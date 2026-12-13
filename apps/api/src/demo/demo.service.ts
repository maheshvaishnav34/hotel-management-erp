import { Injectable } from '@nestjs/common';

export interface DemoRequestItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  hotelName: string;
  roomsCount: number;
  preferredDate: string;
  notes?: string;
  status: 'SCHEDULED' | 'PENDING';
  createdAt: string;
}

export interface CreateDemoRequestDto {
  fullName: string;
  email: string;
  phone: string;
  hotelName: string;
  roomsCount?: number;
  preferredDate: string;
  notes?: string;
}

@Injectable()
export class DemoService {
  private readonly requests: DemoRequestItem[] = [];

  create(dto: CreateDemoRequestDto): DemoRequestItem {
    const item: DemoRequestItem = {
      id: `DEMO-${String(this.requests.length + 1).padStart(3, '0')}`,
      fullName: dto.fullName.trim(),
      email: dto.email.trim(),
      phone: dto.phone.trim(),
      hotelName: dto.hotelName.trim(),
      roomsCount: Number(dto.roomsCount) || 10,
      preferredDate: dto.preferredDate,
      notes: dto.notes?.trim(),
      status: 'SCHEDULED',
      createdAt: new Date().toISOString(),
    };
    this.requests.unshift(item);
    return item;
  }

  findAll(): DemoRequestItem[] {
    return this.requests;
  }
}
