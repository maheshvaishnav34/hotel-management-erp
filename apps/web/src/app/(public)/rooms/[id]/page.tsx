import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BedDouble, Calendar, Maximize2, Users } from 'lucide-react';
import { getRoomById } from '@/data/hotel-queries';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { AmenityList } from '@/components/hotel/amenity-list';

interface RoomDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: RoomDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const result = getRoomById(id);
  if (!result) return { title: 'Room Not Found | StayEase' };
  return {
    title: `${result.room.name} — ${result.hotel.name} | StayEase`,
    description: result.room.description,
  };
}

export default async function RoomDetailPage({ params }: RoomDetailPageProps) {
  const { id } = await params;
  const result = getRoomById(id);

  if (!result) {
    notFound();
  }

  const { room, hotel } = result;

  return (
    <MainLayout>
      <section className="py-12">
        <MainContainer className="space-y-8">
          <div className="space-y-2">
            <Link
              href={`/hotels/${hotel.slug}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              &larr; Back to {hotel.name}
            </Link>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{room.name}</h1>
            <p className="text-muted-foreground">{room.description}</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
                <Image
                  src={room.imageUrl}
                  alt={room.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
              </div>

              <div className="grid grid-cols-3 gap-4 rounded-2xl border p-5 text-sm">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  <span>Max {room.maxGuests} Guests</span>
                </div>
                <div className="flex items-center gap-2">
                  <BedDouble className="h-4 w-4 text-primary" />
                  <span>{room.bedType}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Maximize2 className="h-4 w-4 text-primary" />
                  <span>{room.sizeSqFt} sq ft</span>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-xl font-semibold">Room Facilities</h2>
                <AmenityList amenities={room.amenities} />
              </div>
            </div>

            <aside className="h-fit space-y-5 rounded-2xl border bg-background p-6 shadow-sm">
              <div>
                <p className="text-xs text-muted-foreground">Price per night</p>
                <p className="text-3xl font-bold">
                  ₹{room.pricePerNight.toLocaleString('en-IN')}
                </p>
              </div>

              <div className="space-y-3 rounded-xl bg-muted/40 p-4 text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>Available Dates</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Instant confirmation available for Dec 2026 – Mar 2027.
                </p>
              </div>

              <Link
                href={`/booking?hotel=${hotel.slug}&room=${room.id}`}
                className="block w-full rounded-xl bg-primary py-3 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Book Now
              </Link>
            </aside>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
