'use client';

import { useState, type FormEvent } from 'react';
import { Calendar, MapPin, Search, Users } from 'lucide-react';

interface HotelSearchProps {
  onSearch?: (params: {
    destination: string;
    checkIn: string;
    checkOut: string;
    guests: number;
  }) => void;
}

export function HotelSearch({ onSearch }: HotelSearchProps) {
  const [destination, setDestination] = useState('');
  const [checkIn, setCheckIn] = useState('2026-12-20');
  const [checkOut, setCheckOut] = useState('2026-12-23');
  const [guests, setGuests] = useState(2);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch?.({ destination, checkIn, checkOut, guests });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border bg-background p-3 shadow-lg sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_0.8fr_auto] lg:items-center"
    >
      <label className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3.5 py-2.5">
        <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="w-full">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Destination
          </span>
          <input
            type="text"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="Goa, Udaipur, Manali..."
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
      </label>

      <label className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3.5 py-2.5">
        <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="w-full">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Check-in
          </span>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none"
          />
        </div>
      </label>

      <label className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3.5 py-2.5">
        <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="w-full">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Check-out
          </span>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none"
          />
        </div>
      </label>

      <label className="flex items-center gap-2.5 rounded-xl border bg-muted/30 px-3.5 py-2.5">
        <Users className="h-4 w-4 shrink-0 text-muted-foreground" />
        <div className="w-full">
          <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Guests
          </span>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? 'Guest' : 'Guests'}
              </option>
            ))}
          </select>
        </div>
      </label>

      <button
        type="submit"
        className="inline-flex h-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        <Search className="h-4 w-4" />
        <span>Search</span>
      </button>
    </form>
  );
}
