import { DEMO_HOTELS } from './hotels';
import type { HotelItem, RoomTypeItem } from '@/types/hotel';

export function getHotelBySlug(slug: string): HotelItem | undefined {
  return DEMO_HOTELS.find((hotel) => hotel.slug === slug);
}

export function getRoomById(
  roomId: string,
): { room: RoomTypeItem; hotel: HotelItem } | undefined {
  for (const hotel of DEMO_HOTELS) {
    const room = hotel.rooms.find((r) => r.id === roomId);
    if (room) {
      return { room, hotel };
    }
  }
  return undefined;
}

export function getAllRooms(): Array<{ room: RoomTypeItem; hotel: HotelItem }> {
  return DEMO_HOTELS.flatMap((hotel) =>
    hotel.rooms.map((room) => ({ room, hotel })),
  );
}
