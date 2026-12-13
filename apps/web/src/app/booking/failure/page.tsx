import Link from 'next/link';
import { XCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

export default function BookingFailurePage() {
  return (
    <MainLayout>
      <section className="py-20">
        <MainContainer className="max-w-lg text-center">
          <div className="space-y-5 rounded-2xl border bg-background p-8 shadow-sm">
            <XCircle className="mx-auto h-12 w-12 text-red-600" />
            <h1 className="text-2xl font-bold">Payment Failed</h1>
            <p className="text-sm text-muted-foreground">
              We could not process your payment. No amount has been charged.
            </p>
            <Link
              href="/booking"
              className="inline-block rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Retry Booking
            </Link>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
