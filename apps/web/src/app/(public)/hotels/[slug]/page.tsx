import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Star } from 'lucide-react';
import { DEMO_REVIEWS } from '@/data/hotels';
import { getHotelBySlug } from '@/data/hotel-queries';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { HotelGallery } from '@/components/hotel/hotel-gallery';
import { AmenityList } from '@/components/hotel/amenity-list';
import { RoomCard } from '@/components/hotel/room-card';

interface HotelDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: HotelDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const hotel = getHotelBySlug(slug);
  if (!hotel) return { title: 'Hotel Not Found | StayEase' };
  return {
    title: `${hotel.name} — ${hotel.city} | StayEase`,
    description: hotel.description,
  };
}

export default async function HotelDetailPage({ params }: HotelDetailPageProps) {
  const { slug } = await params;
  const hotel = getHotelBySlug(slug);

  if (!hotel) {
    notFound();
  }

  return (
    <MainLayout>
      <section className="py-10">
        <MainContainer className="space-y-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{hotel.address}</span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{hotel.name}</h1>
              <div className="flex items-center gap-2 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-semibold">{hotel.rating.toFixed(1)}</span>
                <span className="text-muted-foreground">({hotel.reviewCount} verified reviews)</span>
              </div>
            </div>

            <div className="rounded-2xl border bg-muted/30 px-5 py-3 text-right">
              <p className="text-xs text-muted-foreground">Starting from</p>
              <p className="text-2xl font-bold">
                ₹{hotel.pricePerNight.toLocaleString('en-IN')}
                <span className="text-xs font-normal text-muted-foreground"> / night</span>
              </p>
            </div>
          </div>

          <HotelGallery images={hotel.gallery} hotelName={hotel.name} />

          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            <div className="space-y-10">
              <div className="space-y-3">
                <h2 className="text-xl font-semibold">About this property</h2>
                <p className="leading-relaxed text-muted-foreground">{hotel.description}</p>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-semibold">Amenities</h2>
                <AmenityList amenities={hotel.amenities} />
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Available Room Categories</h2>
                <div className="space-y-4">
                  {hotel.rooms.map((room) => (
                    <div key={room.id} className="space-y-2">
                      <RoomCard room={room} />
                      <div className="flex justify-end">
                        <Link
                          href={`/rooms/${room.id}`}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          View full room details &rarr;
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="text-xl font-semibold">Guest Reviews</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {DEMO_REVIEWS.slice(0, 2).map((review) => (
                    <div key={review.id} className="rounded-xl border p-4">
                      <p className="text-sm text-muted-foreground">&ldquo;{review.comment}&rdquo;</p>
                      <p className="mt-3 text-xs font-semibold">
                        {review.guestName} &middot; {review.location}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-2xl border bg-background p-6 shadow-sm">
                <h3 className="text-base font-semibold">Location &amp; Map</h3>
                <p className="mt-1 text-sm text-muted-foreground">{hotel.address}</p>
                <div className="mt-4 flex h-44 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">
                  Interactive Map Preview ({hotel.city})
                </div>
              </div>

              <div className="rounded-2xl border bg-background p-6 shadow-sm">
                <h3 className="text-base font-semibold">Property Policies</h3>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li>Check-in: 2:00 PM &middot; Check-out: 11:00 AM</li>
                  <li>Free cancellation up to 24 hours before check-in</li>
                  <li>Valid government ID required at check-in</li>
                </ul>
              </div>
            </aside>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
