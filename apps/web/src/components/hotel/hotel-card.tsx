import Image from 'next/image';
import Link from 'next/link';
import { MapPin, Star } from 'lucide-react';
import type { HotelItem } from '@/types/hotel';
import { AmenityList } from './amenity-list';

interface HotelCardProps {
  hotel: HotelItem;
}

export function HotelCard({ hotel }: HotelCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-background shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <Image
          src={hotel.imageUrl}
          alt={hotel.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {hotel.tag ? (
          <span className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
            {hotel.tag}
          </span>
        ) : null}
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{hotel.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">({hotel.reviewCount})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span>
              {hotel.city}, {hotel.state}
            </span>
          </div>
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight text-foreground">
            {hotel.name}
          </h3>
          <p className="line-clamp-2 text-sm text-muted-foreground">{hotel.description}</p>
          <AmenityList amenities={hotel.amenities} limit={3} className="pt-1" />
        </div>

        <div className="mt-5 flex items-end justify-between border-t pt-4">
          <div>
            {hotel.originalPrice ? (
              <span className="block text-xs text-muted-foreground line-through">
                ₹{hotel.originalPrice.toLocaleString('en-IN')}
              </span>
            ) : null}
            <div className="flex items-baseline gap-1">
              <span className="text-xl font-bold text-foreground">
                ₹{hotel.pricePerNight.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-muted-foreground">/ night</span>
            </div>
          </div>

          <Link
            href={`/hotels/${hotel.slug}`}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            View Stay
          </Link>
        </div>
      </div>
    </article>
  );
}
