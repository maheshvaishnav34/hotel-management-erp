'use client';

import { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { PartnerShell } from '@/components/partner/partner-shell';
import { fetchWithAuth } from '@/lib/auth-client';

const AMENITY_OPTIONS = [
  'Free Wi-Fi',
  'Infinity Pool',
  'Spa & Wellness',
  'Free Parking',
  'Breakfast Included',
  '24/7 Front Desk',
  'Restaurant & Bar',
  'Fitness Center',
];

export default function PartnerOnboardingPage() {
  const apiUrl =
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

  const [form, setForm] = useState({
    name: '',
    propertyType: 'Hotel',
    starRating: '5',
    city: '',
    state: '',
    pincode: '',
    address: '',
    contactEmail: '',
    contactPhone: '',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    description: '',
    amenities: ['Free Wi-Fi', '24/7 Front Desk'] as string[],
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (
      form.name.trim().length < 3 ||
      form.city.trim().length < 2 ||
      form.state.trim().length < 2 ||
      form.address.trim().length < 5
    ) {
      setError('Please fill in Hotel Name, City, State, and full Address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetchWithAuth(`${apiUrl}/partners/hotels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          address: form.address.trim(),
          description: form.description.trim() || `${form.propertyType} in ${form.city}`,
          starRating: Number(form.starRating) || 4,
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.message || 'Unable to submit property for approval.');
      }

      setSuccess(
        `"${form.name.trim()}" has been submitted for Admin approval!`,
      );
      setForm({
        name: '',
        propertyType: 'Hotel',
        starRating: '5',
        city: '',
        state: '',
        pincode: '',
        address: '',
        contactEmail: '',
        contactPhone: '',
        checkInTime: '14:00',
        checkOutTime: '11:00',
        description: '',
        amenities: ['Free Wi-Fi', '24/7 Front Desk'],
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
    <PartnerShell>
      <div className="max-w-4xl space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Partner Property Onboarding
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Onboard New Hotel
            </h1>
            <p className="text-sm text-muted-foreground">
              Submitted properties require Admin approval before going live.
            </p>
          </div>

          {success && (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-white/10 bg-[#111610] p-6 sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Hotel Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. The Grand Azure Resort & Spa"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Property Type
                </label>
                <select
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm({ ...form, propertyType: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                >
                  <option>Hotel</option>
                  <option>Resort</option>
                  <option>Villa</option>
                  <option>Heritage Palace</option>
                  <option>Boutique Stay</option>
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="Goa"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Goa"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Star Rating
                </label>
                <select
                  value={form.starRating}
                  onChange={(e) =>
                    setForm({ ...form, starRating: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                >
                  <option value="5">5 Star</option>
                  <option value="4">4 Star</option>
                  <option value="3">3 Star</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-300">
                Full Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Calangute Beach Road, North Goa"
                className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contactEmail}
                  onChange={(e) =>
                    setForm({ ...form, contactEmail: e.target.value })
                  }
                  placeholder="reservations@grandazure.in"
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Check-In Time
                </label>
                <input
                  type="time"
                  value={form.checkInTime}
                  onChange={(e) =>
                    setForm({ ...form, checkInTime: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-zinc-300">
                  Check-Out Time
                </label>
                <input
                  type="time"
                  value={form.checkOutTime}
                  onChange={(e) =>
                    setForm({ ...form, checkOutTime: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-300 mb-2">
                Amenities
              </label>
              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((amenity) => {
                  const selected = form.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        selected
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-zinc-300">
                Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Describe your property highlights, nearby attractions, and hospitality..."
                className="mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-50 lime-glow"
              >
                {submitting ? 'Submitting...' : 'Submit for Approval'}
              </button>
            </div>
          </form>
      </div>
    </PartnerShell>
  );
}
