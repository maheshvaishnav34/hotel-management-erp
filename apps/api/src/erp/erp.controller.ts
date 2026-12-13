import { Body, Controller, Get, Header, Post, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { ErpService } from './erp.service';

@Controller('erp')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN, UserRole.HOTEL_OWNER)
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Get('summary')
  getSummary() {
    return this.erpService.getSummary();
  }

  @Get('reservations')
  listReservations() {
    return this.erpService.listReservations();
  }

  @Get('guests')
  listGuests() {
    return this.erpService.listGuests();
  }

  @Post('guests')
  createGuest(
    @Body() body: { bookingId: string; fullName: string; phone?: string; email?: string },
  ) {
    return this.erpService.createGuest(body);
  }

  @Get('rooms')
  listRooms() {
    return this.erpService.listRooms();
  }

  @Get('invoices')
  listInvoices() {
    return this.erpService.listInvoices();
  }

  @Get('housekeeping')
  listHousekeeping() {
    return [];
  }

  @Get('restaurant')
  listRestaurant() {
    return [];
  }

  @Get('inventory')
  listInventory() {
    return [];
  }

  @Get('staff')
  listStaff() {
    return [];
  }

  @Get('reports/export')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="erp-report.csv"')
  exportCsv() {
    return this.erpService.exportReservationsCsv();
  }
}
