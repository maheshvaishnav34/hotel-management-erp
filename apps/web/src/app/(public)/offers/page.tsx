import type { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { SpecialOffersSection } from '@/components/home/special-offers-section';

export const metadata: Metadata = {
  title: 'Offers & Packages | StayEase',
  description: 'Exclusive seasonal discounts and curated hotel packages.',
};

export default function OffersPage() {
  return (
    <MainLayout>
      <SpecialOffersSection />
    </MainLayout>
  );
}
