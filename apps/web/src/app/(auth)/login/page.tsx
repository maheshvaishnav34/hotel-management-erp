'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@hotel/validation';
import {
  getDashboardPathForRole,
  saveAuthSession,
  type StoredAuthUser,
} from '@/lib/auth-client';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const isPartnerRedirect = Boolean(redirectParam?.startsWith('/partner'));
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data: LoginInput) {
    setStatusMessage(null);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1'}/auth/login`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(data),
        },
      );
      const json = (await res.json()) as {
        message?: string;
        accessToken?: string;
        user?: StoredAuthUser;
      };

      if (!res.ok || !json.accessToken || !json.user) {
        setStatusMessage(json.message ?? 'Sign in failed.');
        return;
      }

      saveAuthSession(json.accessToken, json.user);
      setStatusMessage('Signed in successfully. Redirecting...');

      const isSafeRedirect =
        redirectParam &&
        redirectParam.startsWith('/') &&
        !redirectParam.startsWith('//');
      const canAccessPartner =
        json.user.role === 'HOTEL_OWNER' || json.user.role === 'SUPER_ADMIN';

      if (isSafeRedirect && (!isPartnerRedirect || canAccessPartner)) {
        router.push(redirectParam);
        return;
      }

      router.push(getDashboardPathForRole(json.user.role));
    } catch {
      setStatusMessage('Unable to reach authentication server.');
    }
  }

  return (
    <div className="rounded-2xl border bg-background p-8 shadow-sm">
      <h1 className="text-2xl font-bold">
        {isPartnerRedirect ? 'Partner Sign In' : 'Welcome back'}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isPartnerRedirect
          ? 'Sign in with a Hotel Partner or Super Admin account to open Partner Portal.'
          : 'Sign in to manage your stays.'}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase">
            Email
          </label>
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
          <div className="mb-1 flex items-center justify-between">
            <label className="text-xs font-semibold uppercase">Password</label>
            <Link
              href="/forgot-password"
              className="text-xs text-primary hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <input
            type="password"
            {...register('password')}
            className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
          />
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        {statusMessage ? (
          <p className="rounded-lg bg-muted p-3 text-xs font-medium">
            {statusMessage}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{' '}
        <Link
          href="/register"
          className="font-semibold text-primary hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-md">
          <Suspense
            fallback={
              <div className="rounded-2xl border bg-background p-8 text-center text-sm text-muted-foreground">
                Loading sign in...
              </div>
            }
          >
            <LoginFormContent />
          </Suspense>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
