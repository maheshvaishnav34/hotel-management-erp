import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { DemoService, type CreateDemoRequestDto } from './demo.service';

@Controller('demo-requests')
export class DemoController {
  constructor(private readonly demoService: DemoService) {}

  @Post()
  create(@Body() body: CreateDemoRequestDto) {
    if (!body?.fullName?.trim() || !body?.email?.trim() || !body?.hotelName?.trim()) {
      throw new BadRequestException(
        'fullName, email, and hotelName are required.',
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
      throw new BadRequestException('Invalid email format.');
    }
    if (body.roomsCount !== undefined && Number(body.roomsCount) < 1) {
      throw new BadRequestException('roomsCount must be at least 1.');
    }
    return this.demoService.create(body);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.SUPER_ADMIN)
  findAll() {
    return this.demoService.findAll();
  }
}
