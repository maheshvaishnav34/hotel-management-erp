import type { Metadata } from 'next';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | StayEase',
  description: 'Answers to common questions about bookings, cancellations, and check-in.',
};

const FAQS = [
  {
    q: 'How do I receive my booking confirmation?',
    a: 'Your booking confirmation and itinerary are sent immediately via email and are also available under My Bookings.',
  },
  {
    q: 'Can I cancel or modify my reservation?',
    a: 'Yes. Most properties offer free cancellation up to 24 hours before check-in. Check the property policy before confirming.',
  },
  {
    q: 'Are taxes included in the displayed nightly rate?',
    a: 'Base nightly rates are shown upfront, and applicable GST is clearly itemized before you complete your booking.',
  },
];

export default function FaqPage() {
  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-3xl space-y-8">
          <SectionHeading
            eyebrow="Help Center"
            title="Frequently Asked Questions"
            description="Everything you need to know about booking with StayEase."
          />
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl border p-6">
                <h2 className="text-base font-semibold text-foreground">{item.q}</h2>
                <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
              </div>
            ))}
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
