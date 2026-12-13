'use client';

import { useState, type FormEvent } from 'react';
import { Mail } from 'lucide-react';
import { MainContainer } from '@/components/layout/main-container';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  }

  return (
    <section className="py-16">
      <MainContainer>
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-12 lg:flex-row lg:items-center">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Get exclusive hotel deals &amp; travel inspiration
            </h2>
            <p className="text-sm text-primary-foreground/80 sm:text-base">
              Join 25,000+ travelers receiving handpicked weekend escapes and early-bird offers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
            <label className="relative flex-1">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-11 w-full rounded-xl bg-background pl-10 pr-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
            <button
              type="submit"
              className="h-11 rounded-xl bg-secondary px-6 text-sm font-semibold text-secondary-foreground transition hover:opacity-90"
            >
              {submitted ? 'Subscribed!' : 'Subscribe'}
            </button>
          </form>
        </div>
      </MainContainer>
    </section>
  );
}
