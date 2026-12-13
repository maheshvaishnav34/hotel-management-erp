'use client';

import { useState } from 'react';
import { Check, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { MainContainer } from '@/components/layout/main-container';
import { HotelSearch } from '@/components/hotel/hotel-search';

export function HeroSearchSection() {
  const [searchSummary, setSearchSummary] = useState<string | null>(null);

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#090C08] py-16 sm:py-24">
      {/* Radial Neon Lime Ambient Glow */}
      <div className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[#C6FF00]/20 blur-[120px] animate-pulse-glow" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-[320px] w-[320px] rounded-full bg-[#C6FF00]/10 blur-[110px]" />

      <MainContainer className="relative z-10 space-y-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl space-y-5 animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#C6FF00] lime-glow" />
              Curated Stays Across 40+ Destinations
            </span>

            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Discover stays crafted for{' '}
              <span className="text-[#C6FF00]">effortless travel.</span>
            </h1>

            <p className="max-w-2xl text-base text-zinc-400 sm:text-lg">
              Book handpicked boutique hotels, heritage palaces, and coastal resorts with instant
              confirmation and transparent pricing.
            </p>

            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C6FF00]" />
                Instant confirmation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C6FF00]" />
                Zero hidden fees
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#C6FF00]" />
                24/7 concierge support
              </span>
            </div>
          </div>

          {/* Floating Status Pills (Image 1 inspired) */}
          <div className="hidden flex-col gap-4 lg:flex">
            <div className="animate-float-slow inline-flex items-center gap-3 rounded-2xl border border-white/15 bg-[#111610]/90 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur-md">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00]">
                <Zap className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs text-zinc-400">Live Inventory</p>
                <p className="font-semibold text-white">Booking confirmed in 2s</p>
              </div>
            </div>
            <div className="animate-float-slow inline-flex items-center gap-3 self-end rounded-2xl border border-[#C6FF00]/30 bg-[#111610]/90 px-4 py-3 text-sm font-medium text-white shadow-xl backdrop-blur-md [animation-delay:1.2s]">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#C6FF00] text-[#090C08]">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs text-zinc-400">Verified Properties</p>
                <p className="font-semibold text-[#C6FF00]">Best Price Guarantee</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3 animate-fade-up [animation-delay:150ms]">
          <HotelSearch
            onSearch={({ destination, checkIn, checkOut, guests }) => {
              const target = destination.trim() || 'all destinations';
              setSearchSummary(
                `Showing stays for ${target} (${checkIn} to ${checkOut}, ${guests} guests).`,
              );
            }}
          />
          {searchSummary ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C6FF00]">
              <Sparkles className="h-3.5 w-3.5" />
              {searchSummary}
            </p>
          ) : null}
        </div>
      </MainContainer>
    </section>
  );
}
