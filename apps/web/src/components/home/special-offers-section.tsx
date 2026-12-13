import { Tag } from 'lucide-react';
import { DEMO_OFFERS } from '@/data/hotels';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export function SpecialOffersSection() {
  return (
    <section className="border-y bg-muted/30 py-16">
      <MainContainer className="space-y-8">
        <SectionHeading
          eyebrow="Limited Time"
          title="Special Offers"
          description="Unlock member-only rates and seasonal privileges on curated stays."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {DEMO_OFFERS.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-col justify-between rounded-2xl border bg-background p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    <Tag className="h-3.5 w-3.5" />
                    {offer.discountLabel}
                  </span>
                  <span className="text-xs text-muted-foreground">{offer.validUntil}</span>
                </div>
                <h3 className="text-lg font-semibold text-foreground">{offer.title}</h3>
                <p className="text-sm text-muted-foreground">{offer.subtitle}</p>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl border border-dashed bg-muted/40 px-4 py-2.5">
                <span className="text-xs font-medium text-muted-foreground">Promo Code</span>
                <span className="font-mono text-sm font-bold tracking-wider text-foreground">
                  {offer.code}
                </span>
              </div>
            </div>
          ))}
        </div>
      </MainContainer>
    </section>
  );
}
