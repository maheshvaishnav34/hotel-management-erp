import { Star } from 'lucide-react';
import { DEMO_REVIEWS } from '@/data/hotels';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export function CustomerReviewsSection() {
  return (
    <section className="border-y bg-muted/30 py-16">
      <MainContainer className="space-y-8">
        <SectionHeading
          eyebrow="Guest Stories"
          title="Loved by Travelers"
          description="Real feedback from guests who booked their stays with us."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {DEMO_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="flex flex-col justify-between rounded-2xl border bg-background p-6 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="h-4 w-4 fill-amber-400" />
                  <span className="text-sm font-semibold text-foreground">
                    {review.rating.toFixed(1)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="mt-6 border-t pt-4">
                <p className="text-sm font-semibold text-foreground">{review.guestName}</p>
                <p className="text-xs text-muted-foreground">
                  {review.location} &middot; {review.hotelName} ({review.stayDate})
                </p>
              </div>
            </article>
          ))}
        </div>
      </MainContainer>
    </section>
  );
}
