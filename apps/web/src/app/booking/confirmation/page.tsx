import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

interface ConfirmationPageProps {
  searchParams: Promise<{ ref?: string }>;
}

export default async function BookingConfirmationPage({ searchParams }: ConfirmationPageProps) {
  const { ref } = await searchParams;

  return (
    <MainLayout>
      <section className="py-20">
        <MainContainer className="max-w-lg text-center">
          <div className="space-y-5 rounded-2xl border bg-background p-8 shadow-sm">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
            <p className="text-sm text-muted-foreground">
              Your reservation reference is{' '}
              <span className="font-mono font-bold text-foreground">{ref ?? 'STY-8A4F2C'}</span>.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                href="/my-bookings"
                className="inline-block rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90"
              >
                View My Bookings
              </Link>
              <Link
                href="/hotels"
                className="inline-block rounded-xl border px-6 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
              >
                Browse More Stays
              </Link>
            </div>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
