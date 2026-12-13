import { MainLayout } from '@/components/layout/main-layout';
import { HeroSearchSection } from '@/components/home/hero-search-section';
import { FeaturedHotelsSection } from '@/components/home/featured-hotels-section';
import { PopularDestinationsSection } from '@/components/home/popular-destinations-section';
import { RecommendedPropertiesSection } from '@/components/home/recommended-properties-section';
import { SpecialOffersSection } from '@/components/home/special-offers-section';
import { WhyBookWithUsSection } from '@/components/home/why-book-with-us-section';
import { CustomerReviewsSection } from '@/components/home/customer-reviews-section';
import { NewsletterSection } from '@/components/home/newsletter-section';

export default function HomePage() {
  return (
    <MainLayout>
      <HeroSearchSection />
      <FeaturedHotelsSection />
      <PopularDestinationsSection />
      <RecommendedPropertiesSection />
      <SpecialOffersSection />
      <WhyBookWithUsSection />
      <CustomerReviewsSection />
      <NewsletterSection />
    </MainLayout>
  );
}
