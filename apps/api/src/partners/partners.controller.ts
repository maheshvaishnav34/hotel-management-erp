import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BookingStatus, UserRole } from '@prisma/client';
import { CurrentUser, type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { PartnersService } from './partners.service';

@Controller('partners')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HOTEL_OWNER, UserRole.SUPER_ADMIN)
export class PartnersController {
  constructor(private readonly partnersService: PartnersService) {}

  @Post('hotels')
  onboardHotel(
    @CurrentUser() user: AuthenticatedUser,
    @Body()
    body: {
      name: string;
      slug: string;
      description: string;
      address: string;
      city: string;
      state: string;
      starRating?: number;
    },
  ) {
    if (!body?.name?.trim() || !body?.city?.trim() || !body?.state?.trim() || !body?.address?.trim()) {
      throw new BadRequestException('name, address, city, and state are required.');
    }
    if (body.starRating !== undefined && (Number(body.starRating) < 1 || Number(body.starRating) > 5)) {
      throw new BadRequestException('starRating must be between 1 and 5.');
    }
    return this.partnersService.onboardHotel(user.userId, {
      ...body,
      slug: body.slug?.trim() || body.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: body.description?.trim() || `${body.name.trim()} in ${body.city.trim()}`,
    });
  }

  @Get('hotels')
  listMyHotels(@CurrentUser() user: AuthenticatedUser) {
    return this.partnersService.listMyHotels(user.userId);
  }

  @Post('hotels/:hotelId/rooms')
  createRoom(
    @CurrentUser() user: AuthenticatedUser,
    @Param('hotelId') hotelId: string,
    @Body()
    body: {
      name: string;
      description: string;
      bedType: string;
      maxGuests: number;
      basePrice: number;
      totalUnits: number;
    },
  ) {
    if (!body?.name?.trim()) {
      throw new BadRequestException('Room name is required.');
    }
    if (Number(body.basePrice) < 100 || Number(body.totalUnits) < 1 || Number(body.maxGuests) < 1) {
      throw new BadRequestException('basePrice >= 100, totalUnits >= 1, and maxGuests >= 1 are required.');
    }
    return this.partnersService.createRoom(user.userId, hotelId, body);
  }

  @Put('rooms/:roomId/inventory')
  updateInventory(
    @CurrentUser() user: AuthenticatedUser,
    @Param('roomId') roomId: string,
    @Body() body: { date: string; availableUnits: number; priceOverride?: number },
  ) {
    if (!body?.date?.trim() || Number(body.availableUnits) < 0) {
      throw new BadRequestException('Valid date and availableUnits >= 0 are required.');
    }
    return this.partnersService.updateRoomInventory(user.userId, roomId, body);
  }

  @Get('bookings')
  listBookings(
    @CurrentUser() user: AuthenticatedUser,
    @Query('status') status?: BookingStatus,
  ) {
    return this.partnersService.listBookings(user.userId, status);
  }

  @Patch('bookings/:bookingId/status')
  updateBookingStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Param('bookingId') bookingId: string,
    @Body() body: { status: BookingStatus },
  ) {
    if (!body?.status || !Object.values(BookingStatus).includes(body.status)) {
      throw new BadRequestException('Valid booking status is required.');
    }
    return this.partnersService.updateBookingStatus(user.userId, bookingId, body.status);
  }

  @Get('earnings')
  getEarnings(@CurrentUser() user: AuthenticatedUser) {
    return this.partnersService.getEarnings(user.userId);
  }
}
