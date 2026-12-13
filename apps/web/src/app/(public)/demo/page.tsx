'use client';

import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

export default function DemoPage() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    hotelName: '',
    roomsCount: '25',
    preferredDate: '2026-12-15',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{
    id: string;
    createdAt: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(null);

    if (
      form.fullName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) ||
      form.hotelName.trim().length < 2
    ) {
      setError('Please enter a valid name, email, and hotel/property name.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${apiUrl}/demo-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          roomsCount: Number(form.roomsCount) || 10,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || 'Unable to submit demo request.');
      }
      const data = await res.json();
      setSuccess({ id: data.id, createdAt: data.createdAt });
      setForm({
        fullName: '',
        email: '',
        phone: '',
        hotelName: '',
        roomsCount: '25',
        preferredDate: '2026-12-15',
        notes: '',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Something went wrong.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-[#C6FF00]/15 blur-[120px]" />
        <MainContainer className="relative z-10 space-y-12">
          <div className="max-w-2xl space-y-3 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Platform Demo
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
              Experience the full{' '}
              <span className="text-primary">Hotel ERP &amp; Booking</span>{' '}
              suite.
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Launch any module instantly below or schedule a personalized
              walkthrough with our onboarding team.
            </p>
          </div>

          {/* Request Guided Demo Form */}
          <div className="rounded-2xl border bg-card p-6 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold">Request a Guided Live Demo</h2>
              <p className="text-sm text-muted-foreground">
                Submit your property details and our team will activate a
                custom sandbox for you.
              </p>
            </div>

            {success && (
              <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <p className="font-semibold">
                    Demo Request Scheduled ({success.id})
                  </p>
                  <p className="text-xs opacity-80">
                    Recorded at {new Date(success.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="Vikram Oberoi"
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Work Email *
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="vikram@grandazure.in"
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Hotel / Property Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.hotelName}
                  onChange={(e) =>
                    setForm({ ...form, hotelName: e.target.value })
                  }
                  placeholder="The Grand Azure Resort"
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Number of Rooms
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.roomsCount}
                  onChange={(e) =>
                    setForm({ ...form, roomsCount: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground">
                  Preferred Demo Date
                </label>
                <div className="relative mt-1">
                  <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="date"
                    value={form.preferredDate}
                    onChange={(e) =>
                      setForm({ ...form, preferredDate: e.target.value })
                    }
                    className="w-full rounded-xl border bg-background py-2.5 pl-9 pr-3.5 text-sm focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-muted-foreground">
                  Notes / Requirements
                </label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Tell us about your front desk, POS, or multi-branch needs..."
                  className="mt-1 w-full rounded-xl border bg-background px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 lime-glow"
                >
                  {submitting ? 'Submitting...' : 'Schedule Live Demo'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
