import { Controller, Get, Param, Query } from '@nestjs/common';
import { HotelsService } from './hotels.service';
import { SearchHotelsDto } from './dto/search-hotels.dto';

@Controller('hotels')
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get('search')
  search(@Query() query: SearchHotelsDto) {
    return this.hotelsService.search(query);
  }

  @Get(':slug/availability')
  checkAvailability(
    @Param('slug') slug: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @Query('rooms') rooms = '1',
    @Query('ratePlanId') ratePlanId?: string,
  ) {
    return this.hotelsService.checkAvailability(slug, {
      checkIn,
      checkOut,
      rooms: Number(rooms) || 1,
      ratePlanId,
    });
  }
}
