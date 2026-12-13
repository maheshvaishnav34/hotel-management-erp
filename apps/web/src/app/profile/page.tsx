'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  changePasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type UpdateProfileInput,
} from '@hotel/validation';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

export default function ProfilePage() {
  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: { fullName: 'Guest User', phone: '' },
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  return (
    <MainLayout>
      <section className="py-14">
        <MainContainer className="max-w-3xl space-y-10">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
            <p className="text-sm text-muted-foreground">
              Manage your personal details and security preferences.
            </p>
          </div>

          <form
            onSubmit={profileForm.handleSubmit(() => {})}
            className="space-y-4 rounded-2xl border bg-background p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold">Profile Information</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Full Name</label>
              <input
                type="text"
                {...profileForm.register('fullName')}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Phone</label>
              <input
                type="tel"
                {...profileForm.register('phone')}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Save Profile
            </button>
          </form>

          <form
            onSubmit={passwordForm.handleSubmit(() => {})}
            className="space-y-4 rounded-2xl border bg-background p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold">Change Password</h2>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">Current Password</label>
              <input
                type="password"
                {...passwordForm.register('currentPassword')}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase">New Password</label>
              <input
                type="password"
                {...passwordForm.register('newPassword')}
                className="w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Update Password
            </button>
          </form>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
