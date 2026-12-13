'use client';

import { cn } from '@/lib/utils';

const CATEGORIES = ['All', 'Beachfront', 'Heritage', 'Mountain View', 'Business & Design', 'Eco Luxury'];

interface HotelFiltersProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export function HotelFilters({ selectedCategory, onSelectCategory }: HotelFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter hotels by category">
      {CATEGORIES.map((category) => {
        const active = selectedCategory === category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onSelectCategory(category)}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm',
              active
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'border bg-background text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            {category}
          </button>
        );
      })}
    </div>
  );
}
