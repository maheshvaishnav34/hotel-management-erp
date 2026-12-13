'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerSchema, type RegisterInput } from '@hotel/validation';
import { getDashboardPathForRole, saveAuthSession, type StoredAuthUser } from '@/lib/auth-client';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

export default function RegisterPage() {
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data: RegisterInput) {
    setStatusMessage(null);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1'}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as {
        accessToken?: string;
        user?: StoredAuthUser;
        message?: string | string[];
      };

      if (res.ok && json.accessToken && json.user) {
        saveAuthSession(json.accessToken, json.user);
        router.push(getDashboardPathForRole(json.user.role));
        router.refresh();
        return;
      }

      const msg = Array.isArray(json.message) ? json.message.join(', ') : json.message;
      setStatusMessage(msg ?? 'Registration failed.');
    } catch {
      setStatusMessage('Unable to reach authentication server.');
    }
  }

  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-md">
          <div className="rounded-2xl border bg-background p-8 shadow-sm">
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-1 text-sm text-muted-foreground">Create an account for member-only rates.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase">Full Name</label>
                <input
                  type="text"
                  {...register('fullName')}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
                {errors.fullName ? (
                  <p className="mt-1 text-xs text-red-600">{errors.fullName.message}</p>
                ) : null}
              </div>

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
                <label className="mb-1 block text-xs font-semibold uppercase">Password</label>
                <input
                  type="password"
                  {...register('password')}
                  className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
                />
                {errors.password ? (
                  <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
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
                {isSubmitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-primary hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
