'use client';

import { useMemo, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { DEMO_HOTELS } from '@/data/hotels';
import { LoadingState } from '@/components/shared/loading-state';
import { HotelSearch } from './hotel-search';
import { HotelGrid } from './hotel-grid';

const ALL_AMENITIES = [
  'Free Wi-Fi',
  'Breakfast Included',
  'Spa & Wellness',
  'Airport Shuttle',
  'Fitness Center',
];

interface HotelCatalogProps {
  initialCity?: string;
}

export function HotelCatalog({ initialCity = '' }: HotelCatalogProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [city, setCity] = useState(initialCity);
  const [maxPrice, setMaxPrice] = useState(12000);
  const [minRating, setMinRating] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'rating' | 'price-asc' | 'price-desc'>('rating');
  const [page, setPage] = useState(1);
  const pageSize = 6;

  function syncUrl(nextCity: string) {
    const params = new URLSearchParams();
    if (nextCity.trim()) params.set('city', nextCity.trim());
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const { isFetching } = useQuery({
    queryKey: ['hotels-search', city, maxPrice, minRating, selectedAmenities, sortBy, page],
    queryFn: async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
      const params = new URLSearchParams({
        page: String(page),
        limit: String(pageSize),
        sortBy,
      });
      if (city.trim()) params.set('city', city.trim());
      if (minRating > 0) params.set('starRating', String(Math.floor(minRating)));
      if (selectedAmenities.length > 0) params.set('amenities', selectedAmenities.join(','));

      try {
        const res = await fetch(`${apiUrl}/hotels/search?${params.toString()}`);
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    },
    retry: false,
  });

  function toggleAmenity(amenity: string) {
    setPage(1);
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((item) => item !== amenity) : [...prev, amenity],
    );
  }

  function resetAll() {
    setCity('');
    setMaxPrice(12000);
    setMinRating(0);
    setSelectedAmenities([]);
    setSortBy('rating');
    setPage(1);
    syncUrl('');
  }

  const filtered = useMemo(() => {
    const list = DEMO_HOTELS.filter((hotel) => {
      const matchesCity =
        !city.trim() ||
        hotel.city.toLowerCase().includes(city.trim().toLowerCase()) ||
        hotel.name.toLowerCase().includes(city.trim().toLowerCase());
      const matchesPrice = hotel.pricePerNight <= maxPrice;
      const matchesRating = hotel.rating >= minRating;
      const matchesAmenities = selectedAmenities.every((a) => hotel.amenities.includes(a));
      return matchesCity && matchesPrice && matchesRating && matchesAmenities;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.pricePerNight - b.pricePerNight;
      if (sortBy === 'price-desc') return b.pricePerNight - a.pricePerNight;
      return b.rating - a.rating;
    });
  }, [city, maxPrice, minRating, selectedAmenities, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-8">
      <HotelSearch
        onSearch={({ destination }) => {
          setCity(destination);
          setPage(1);
          syncUrl(destination);
        }}
      />

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-6 rounded-2xl border bg-background p-5 shadow-sm lg:sticky lg:top-24 lg:h-fit">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-foreground">
              Filters
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-medium text-primary hover:underline"
            >
              Reset
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span>Max Price / night</span>
              <span>₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={3000}
              max={12000}
              step={500}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setPage(1);
              }}
              className="w-full accent-primary"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Minimum Rating
            </p>
            <div className="flex flex-wrap gap-2">
              {[0, 4.5, 4.7, 4.8].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => {
                    setMinRating(rating);
                    setPage(1);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    minRating === rating
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  {rating === 0 ? 'Any' : `${rating}+ ★`}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Amenities
            </p>
            <div className="space-y-2">
              {ALL_AMENITIES.map((amenity) => (
                <label key={amenity} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedAmenities.includes(amenity)}
                    onChange={() => toggleAmenity(amenity)}
                    className="rounded border-border accent-primary"
                  />
                  <span>{amenity}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filtered.length}</span>{' '}
              {filtered.length === 1 ? 'property' : 'properties'}
              {city ? ` for "${city}"` : ''}
            </p>

            <select
              aria-label="Sort properties"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'rating' | 'price-asc' | 'price-desc')}
              className="rounded-lg border bg-background px-3 py-2 text-sm font-medium outline-none"
            >
              <option value="rating">Top Rated</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>

          {isFetching ? (
            <LoadingState label="Checking live availability..." />
          ) : (
            <HotelGrid hotels={paginated} onResetFilters={resetAll} />
          )}

          {totalPages > 1 ? (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`h-9 w-9 rounded-lg border text-sm font-medium transition ${
                    page === num
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'hover:bg-muted'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
