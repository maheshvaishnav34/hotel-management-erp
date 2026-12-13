import { BadgeCheck, Clock, Headphones, ShieldCheck } from 'lucide-react';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

const BENEFITS = [
  {
    icon: BadgeCheck,
    title: 'Verified Properties',
    description: 'Every hotel is personally vetted for cleanliness, comfort, and authentic hospitality.',
  },
  {
    icon: ShieldCheck,
    title: 'Best Price Guarantee',
    description: 'Transparent pricing with zero hidden fees and instant Razorpay checkout.',
  },
  {
    icon: Clock,
    title: 'Flexible Cancellation',
    description: 'Plans change. Enjoy free cancellation on eligible bookings up to 24 hours prior.',
  },
  {
    icon: Headphones,
    title: '24/7 Guest Concierge',
    description: 'Dedicated support before, during, and after your stay whenever you need us.',
  },
];

export function WhyBookWithUsSection() {
  return (
    <section className="py-16">
      <MainContainer className="space-y-10">
        <SectionHeading
          eyebrow="Our Promise"
          title="Why Book With Us"
          description="Designed for peace of mind from search to check-out."
          align="center"
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border bg-background p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{item.description}</p>
              </div>
            );
          })}
        </div>
      </MainContainer>
    </section>
  );
}
