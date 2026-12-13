import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AmenityListProps {
  amenities: string[];
  limit?: number;
  className?: string;
}

export function AmenityList({ amenities, limit, className }: AmenityListProps) {
  const visible = limit ? amenities.slice(0, limit) : amenities;
  const remaining = limit && amenities.length > limit ? amenities.length - limit : 0;

  return (
    <ul className={cn('flex flex-wrap gap-2', className)}>
      {visible.map((amenity) => (
        <li
          key={amenity}
          className="inline-flex items-center gap-1 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
        >
          <Check className="h-3 w-3 text-primary" />
          <span>{amenity}</span>
        </li>
      ))}
      {remaining > 0 ? (
        <li className="inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">
          +{remaining} more
        </li>
      ) : null}
    </ul>
  );
}
