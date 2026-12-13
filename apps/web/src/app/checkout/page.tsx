'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';
import { fetchWithAuth, getStoredUser } from '@/lib/auth-client';

interface PendingBooking {
  hotelId: string;
  hotelName?: string;
  roomId: string;
  roomName?: string;
  checkIn: string;
  checkOut: string;
  roomsCount: number;
  couponCode?: string;
  guests: { fullName: string; email?: string; isPrimary: boolean }[];
  finalTotal?: number;
}

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [pending, setPending] = useState<PendingBooking | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const raw = sessionStorage.getItem('pending_booking');
      if (raw) {
        try {
          setPending(JSON.parse(raw) as PendingBooking);
        } catch {
          setPending(null);
        }
      }
    }
  }, []);

  const amount = Number(pending?.finalTotal ?? searchParams.get('total') ?? 14558);

  const handleConfirmAndPay = async () => {
    setError('');
    if (!getStoredUser()) {
      setError('Please sign in first so your booking is saved to your account.');
      return;
    }

    if (!pending) {
      setError('Booking details expired. Please select your room again.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hotelId: pending.hotelId,
          roomId: pending.roomId,
          checkIn: pending.checkIn,
          checkOut: pending.checkOut,
          roomsCount: pending.roomsCount,
          couponCode: pending.couponCode,
          guests: pending.guests,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          body.message || 'Unable to create booking. Please try again.',
        );
      }

      const created = await res.json();
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('pending_booking');
      }
      router.push(
        `/booking/confirmation?ref=${encodeURIComponent(created.bookingRef ?? 'CONFIRMED')}`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 rounded-2xl border bg-[#111610] p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-white">Secure Checkout</h1>
      </div>
      <p className="text-sm text-muted-foreground">
        Review your final server-verified amount before completing payment.
      </p>

      {pending?.hotelName && (
        <div className="rounded-xl border border-white/10 bg-black/30 p-4 text-xs text-zinc-300 space-y-1">
          <p className="font-bold text-white">{pending.hotelName}</p>
          <p>
            {pending.roomName} · {pending.roomsCount} room(s)
          </p>
          <p>
            {new Date(pending.checkIn).toLocaleDateString()} →{' '}
            {new Date(pending.checkOut).toLocaleDateString()}
          </p>
        </div>
      )}

      <div className="rounded-xl bg-black/40 p-4">
        <p className="text-xs text-muted-foreground">Total Payable</p>
        <p className="text-3xl font-bold text-primary">
          ₹{amount.toLocaleString('en-IN')}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300 space-y-2">
          <p>{error}</p>
          {!getStoredUser() && (
            <Link
              href="/login"
              className="inline-block font-bold text-primary underline"
            >
              Sign in now →
            </Link>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleConfirmAndPay()}
          className="w-full rounded-xl bg-primary py-3 text-center text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 lime-glow"
        >
          {submitting ? 'Confirming Booking...' : 'Confirm & Pay'}
        </button>
        <Link
          href="/booking/failure"
          className="w-full rounded-xl border border-white/15 py-2.5 text-center text-xs font-medium text-muted-foreground hover:bg-white/5"
        >
          Simulate Payment Failure
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-lg">
          <Suspense
            fallback={
              <div className="rounded-2xl border bg-[#111610] p-8 text-center text-sm text-zinc-400">
                Loading checkout...
              </div>
            }
          >
            <CheckoutContent />
          </Suspense>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
