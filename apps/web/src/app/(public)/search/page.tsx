import type { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';
import { HotelCatalog } from '@/components/hotel/hotel-catalog';

export const metadata: Metadata = {
  title: 'Search Results | StayEase',
  description: 'Search available hotels and resorts by destination, dates, and guests.',
};

interface SearchPageProps {
  searchParams: Promise<{ city?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { city } = await searchParams;

  return (
    <MainLayout>
      <section className="py-12">
        <MainContainer className="space-y-8">
          <SectionHeading
            eyebrow="Search Results"
            title={city ? `Stays in ${city}` : 'Search Available Stays'}
            description="Refine your results using price, star rating, and amenity filters."
          />
          <HotelCatalog initialCity={city ?? ''} />
        </MainContainer>
      </section>
    </MainLayout>
  );
}
