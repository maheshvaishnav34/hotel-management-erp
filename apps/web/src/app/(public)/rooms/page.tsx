import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllRooms } from '@/data/hotel-queries';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { SectionHeading } from '@/components/shared/section-heading';
import { RoomCard } from '@/components/hotel/room-card';

export const metadata: Metadata = {
  title: 'Luxury Rooms & Suites | StayEase',
  description: 'Explore handpicked rooms and suites across our partner properties.',
};

export default function RoomsPage() {
  const rooms = getAllRooms();

  return (
    <MainLayout>
      <section className="py-12">
        <MainContainer className="space-y-8">
          <SectionHeading
            eyebrow="Suites & Rooms"
            title="All Room Categories"
            description="Compare room sizes, capacities, and nightly rates."
          />
          <div className="space-y-6">
            {rooms.map(({ room, hotel }) => (
              <div key={room.id} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {hotel.name} &middot; {hotel.city}
                </p>
                <RoomCard room={room} />
                <div className="flex justify-end">
                  <Link
                    href={`/rooms/${room.id}`}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    View room &amp; availability &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
