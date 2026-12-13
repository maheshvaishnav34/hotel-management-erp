'use client';

import Image from 'next/image';
import { BedDouble, Maximize2, Users } from 'lucide-react';
import type { RoomTypeItem } from '@/types/hotel';
import { AmenityList } from './amenity-list';

interface RoomCardProps {
  room: RoomTypeItem;
  onSelect?: (room: RoomTypeItem) => void;
}

export function RoomCard({ room, onSelect }: RoomCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border bg-background shadow-sm md:flex-row">
      <div className="relative aspect-[16/10] w-full shrink-0 bg-muted md:w-72">
        <Image
          src={room.imageUrl}
          alt={room.name}
          fill
          sizes="(max-width: 768px) 100vw, 288px"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          <h3 className="text-lg font-semibold text-foreground">{room.name}</h3>
          <p className="text-sm text-muted-foreground">{room.description}</p>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" /> Up to {room.maxGuests} guests
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-3.5 w-3.5" /> {room.bedType}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5" /> {room.sizeSqFt} sq ft
            </span>
          </div>
          <AmenityList amenities={room.amenities} limit={4} />
        </div>

        <div className="mt-4 flex items-center justify-between border-t pt-4">
          <div>
            <span className="text-xl font-bold text-foreground">
              ₹{room.pricePerNight.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-muted-foreground"> / night</span>
          </div>
          <button
            type="button"
            onClick={() => onSelect?.(room)}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Select Room
          </button>
        </div>
      </div>
    </article>
  );
}
