import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export const metadata: Metadata = {
  title: 'Contact Us | StayEase',
  description: 'Reach our 24/7 guest concierge or partner support team.',
};

export default function ContactPage() {
  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="grid gap-10 lg:grid-cols-2">
          <div className="space-y-6">
            <SectionHeading
              eyebrow="Get in Touch"
              title="We are here to help 24/7"
              description="Questions about a booking, group stay, or partnering with StayEase? Reach out anytime."
            />
            <div className="space-y-4 text-sm text-muted-foreground">
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary" /> +91 800-123-4567
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-primary" /> support@stayease.example.com
              </p>
              <p className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-primary" /> Indiranagar, Bengaluru, India
              </p>
            </div>
          </div>

          <form className="space-y-4 rounded-2xl border bg-background p-6 shadow-sm">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Full Name</label>
              <input
                type="text"
                required
                placeholder="Your name"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Email</label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Message</label>
              <textarea
                rows={4}
                required
                placeholder="How can we help?"
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Send Message
            </button>
          </form>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
