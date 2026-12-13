import { Body, Controller, Get, Header, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { BookingStatus, DiscountType, HotelStatus, UserRole } from '@prisma/client';
import { CurrentUser, type AuthenticatedUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { AdminService } from './admin.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('hotels')
  listHotels(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('status') status?: HotelStatus,
  ) {
    return this.adminService.listHotels(Number(page) || 1, Number(limit) || 20, status);
  }

  @Post('hotels')
  createHotel(
    @CurrentUser() admin: AuthenticatedUser,
    @Body()
    body: {
      name: string;
      city: string;
      state: string;
      address: string;
      description: string;
      starRating?: number;
      status?: HotelStatus;
    },
  ) {
    return this.adminService.createHotel(admin.userId, body);
  }

  @Post('hotels/:hotelId/rooms')
  createRoom(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('hotelId') hotelId: string,
    @Body()
    body: {
      name: string;
      description?: string;
      bedType: string;
      maxGuests?: number;
      basePrice: number;
      totalUnits?: number;
    },
  ) {
    return this.adminService.createRoom(admin.userId, hotelId, body);
  }

  @Patch('hotels/:id/status')
  updateHotelStatus(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: { status: HotelStatus },
  ) {
    return this.adminService.updateHotelStatus(admin.userId, id, body.status);
  }

  @Get('users')
  listUsers(
    @Query('role') role?: UserRole,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.adminService.listUsers(role, Number(page) || 1, Number(limit) || 20);
  }

  @Post('users')
  createUser(
    @CurrentUser() admin: AuthenticatedUser,
    @Body()
    body: {
      fullName: string;
      email: string;
      phone?: string;
      role: UserRole;
      password: string;
    },
  ) {
    return this.adminService.createUser(admin.userId, body);
  }

  @Patch('users/:id/status')
  toggleUserStatus(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.adminService.toggleUserStatus(admin.userId, id, body.isActive);
  }

  @Get('bookings')
  listBookings(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.adminService.listBookings(Number(page) || 1, Number(limit) || 20);
  }

  @Post('bookings')
  createBooking(
    @CurrentUser() admin: AuthenticatedUser,
    @Body()
    body: {
      hotelId: string;
      roomId: string;
      checkIn: string;
      checkOut: string;
      roomsCount?: number;
      guestName: string;
      guestEmail?: string;
    },
  ) {
    return this.adminService.createBooking(admin.userId, body);
  }

  @Patch('bookings/:id/status')
  updateBookingStatus(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('id') id: string,
    @Body() body: { status: BookingStatus },
  ) {
    return this.adminService.updateBookingStatus(admin.userId, id, body.status);
  }

  @Patch('bookings/:id/cancel')
  cancelBooking(@CurrentUser() admin: AuthenticatedUser, @Param('id') id: string) {
    return this.adminService.cancelBooking(admin.userId, id);
  }

  @Get('payments')
  listPayments(@Query('page') page = '1', @Query('limit') limit = '20') {
    return this.adminService.listPayments(Number(page) || 1, Number(limit) || 20);
  }

  @Post('payments')
  recordPayment(
    @CurrentUser() admin: AuthenticatedUser,
    @Body()
    body: { bookingId: string; amount: number; provider?: string; providerPaymentId?: string },
  ) {
    return this.adminService.recordPayment(admin.userId, body);
  }

  @Post('payments/:paymentId/refund')
  issueRefund(
    @CurrentUser() admin: AuthenticatedUser,
    @Param('paymentId') paymentId: string,
    @Body() body: { amount?: number; reason?: string },
  ) {
    return this.adminService.issueRefund(admin.userId, paymentId, body);
  }

  @Get('coupons')
  listCoupons() {
    return this.adminService.listCoupons();
  }

  @Post('coupons')
  createCoupon(
    @Body()
    body: {
      code: string;
      discountType: DiscountType;
      discountValue: number;
      validUntil: string;
    },
  ) {
    return this.adminService.createCoupon(body);
  }

  @Get('audit-logs')
  listAuditLogs(@Query('page') page = '1', @Query('limit') limit = '30') {
    return this.adminService.listAuditLogs(Number(page) || 1, Number(limit) || 30);
  }

  @Get('reports/export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="bookings-report.csv"')
  exportReport() {
    return this.adminService.exportBookingsCsv();
  }
}
