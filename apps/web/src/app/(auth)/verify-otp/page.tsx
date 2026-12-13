'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { verifyOtpSchema, type VerifyOtpInput } from '@hotel/validation';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

export default function VerifyOtpPage() {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
  });

  async function onSubmit(data: VerifyOtpInput) {
    setStatusMessage(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1'}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { message?: string };
      setStatusMessage(json.message ?? (res.ok ? 'Email verified.' : 'Verification failed.'));
    } catch {
      setStatusMessage('Unable to reach authentication server.');
    }
  }

  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-md">
          <div className="rounded-2xl border bg-background p-8 shadow-sm">
            <h1 className="text-2xl font-bold">Verify your email</h1>
            <p className="mt-1 text-sm text-muted-foreground">Enter the 6-digit OTP sent to your email.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Email</label>
                <input
                  type="email"
                  {...register('email')}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
                {errors.email ? (
                  <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                ) : null}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">6-Digit OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  {...register('otp')}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm tracking-widest outline-none focus:border-primary"
                />
                {errors.otp ? (
                  <p className="mt-1 text-xs text-red-600">{errors.otp.message}</p>
                ) : null}
              </div>

              {statusMessage ? (
                <p className="rounded-lg bg-muted p-3 text-xs font-medium">{statusMessage}</p>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                {isSubmitting ? 'Verifying...' : 'Verify OTP'}
              </button>
            </form>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
