import type { HotelItem } from '@/types/hotel';
import { EmptyState } from '@/components/shared/empty-state';
import { HotelCard } from './hotel-card';

interface HotelGridProps {
  hotels: HotelItem[];
  onResetFilters?: () => void;
}

export function HotelGrid({ hotels, onResetFilters }: HotelGridProps) {
  if (hotels.length === 0) {
    return <EmptyState onReset={onResetFilters} />;
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {hotels.map((hotel) => (
        <HotelCard key={hotel.id} hotel={hotel} />
      ))}
    </div>
  );
}
