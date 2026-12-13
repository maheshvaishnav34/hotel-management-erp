'use client';

import { useMemo, useState } from 'react';
import { DEMO_HOTELS } from '@/data/hotels';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';
import { HotelFilters } from '@/components/hotel/hotel-filters';
import { HotelGrid } from '@/components/hotel/hotel-grid';

export function FeaturedHotelsSection() {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredHotels = useMemo(() => {
    const featured = DEMO_HOTELS.filter((hotel) => hotel.isFeatured);
    if (selectedCategory === 'All') {
      return featured;
    }
    return DEMO_HOTELS.filter((hotel) => hotel.tag === selectedCategory);
  }, [selectedCategory]);

  return (
    <section className="py-16">
      <MainContainer className="space-y-8">
        <SectionHeading
          eyebrow="Handpicked Collection"
          title="Featured Hotels"
          description="Explore our highest-rated properties loved by travelers for design, comfort, and hospitality."
          actionLabel="View all hotels"
          actionHref="/hotels"
        />

        <HotelFilters
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <HotelGrid
          hotels={filteredHotels}
          onResetFilters={() => setSelectedCategory('All')}
        />
      </MainContainer>
    </section>
  );
}
