import Image from 'next/image';
import Link from 'next/link';
import { DEMO_DESTINATIONS } from '@/data/hotels';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';

export function PopularDestinationsSection() {
  return (
    <section className="border-y bg-muted/30 py-16">
      <MainContainer className="space-y-8">
        <SectionHeading
          eyebrow="Explore India"
          title="Popular Destinations"
          description="From sunlit beaches to misty mountain ridges, find your next getaway."
          actionLabel="Explore destinations"
          actionHref="/hotels"
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DEMO_DESTINATIONS.map((destination) => (
            <Link
              key={destination.id}
              href={`/hotels?city=${encodeURIComponent(destination.name)}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-sm"
            >
              <Image
                src={destination.imageUrl}
                alt={destination.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-xs font-medium text-white/80">{destination.state}</p>
                <h3 className="text-xl font-bold">{destination.name}</h3>
                <p className="mt-1 text-xs text-white/90">
                  {destination.propertyCount} stays &middot; From ₹
                  {destination.startingPrice.toLocaleString('en-IN')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </MainContainer>
    </section>
  );
}
