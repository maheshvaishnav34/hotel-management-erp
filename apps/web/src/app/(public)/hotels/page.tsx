import type { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';
import { HotelCatalog } from '@/components/hotel/hotel-catalog';

export const metadata: Metadata = {
  title: 'Hotels & Resorts | StayEase',
  description: 'Browse curated hotels, resorts, and boutique stays across India.',
};

interface HotelsPageProps {
  searchParams: Promise<{ city?: string }>;
}

export default async function HotelsPage({ searchParams }: HotelsPageProps) {
  const { city } = await searchParams;

  return (
    <MainLayout>
      <section className="py-12">
        <MainContainer className="space-y-8">
          <SectionHeading
            eyebrow="Curated Stays"
            title="Explore Hotels & Resorts"
            description="Filter by destination, price, rating, and amenities to find your ideal stay."
          />
          <HotelCatalog initialCity={city ?? ''} />
        </MainContainer>
      </section>
    </MainLayout>
  );
}
