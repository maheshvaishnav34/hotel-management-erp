import type { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export const metadata: Metadata = {
  title: 'About Us | StayEase',
  description: 'Learn about StayEase and our mission to curate effortless hospitality.',
};

export default function AboutPage() {
  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-4xl space-y-10">
          <SectionHeading
            eyebrow="Our Story"
            title="Hospitality built on trust and design"
            description="StayEase connects discerning travelers with verified boutique hotels, heritage palaces, and coastal resorts."
          />
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              { label: 'Verified Properties', value: '350+' },
              { label: 'Destinations', value: '40+' },
              { label: 'Guest Satisfaction', value: '4.8 / 5' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border p-6 text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
