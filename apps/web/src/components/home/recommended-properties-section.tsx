import { DEMO_HOTELS } from '@/data/hotels';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';
import { HotelGrid } from '@/components/hotel/hotel-grid';

export function RecommendedPropertiesSection() {
  const recommended = DEMO_HOTELS.filter((hotel) => hotel.isRecommended).slice(0, 3);

  return (
    <section className="py-16">
      <MainContainer className="space-y-8">
        <SectionHeading
          eyebrow="Editor's Choice"
          title="Recommended Properties"
          description="Stays selected for exceptional guest reviews, prime locations, and thoughtful amenities."
          actionLabel="See all recommendations"
          actionHref="/hotels"
        />

        <HotelGrid hotels={recommended} />
      </MainContainer>
    </section>
  );
}
