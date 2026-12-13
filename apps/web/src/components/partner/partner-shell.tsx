'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BedDouble,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  Menu,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { getStoredUser } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

const PARTNER_GROUPS = [
  {
    label: 'Partner Portal',
    items: [
      { href: '/partner', label: 'Overview', icon: LayoutDashboard },
      { href: '/partner/onboarding', label: 'Onboard Hotel', icon: PlusCircle },
      { href: '/partner/rooms', label: 'Rooms & Calendar', icon: BedDouble },
      { href: '/partner/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/partner/inventory', label: 'Room Inventory', icon: Building2 },
    ],
  },
];

function PartnerSidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const isActive = (href: string) =>
    href === '/partner' ? pathname === '/partner' : pathname.startsWith(href);

  return (
    <div className="flex h-full flex-col">
      <BrandLogo href="/partner" subtitle="Partner & ERP" className="mb-6" />

      <div className="flex-1 space-y-6 overflow-y-auto pr-1">
        {PARTNER_GROUPS.map((group) => (
          <div key={group.label} className="space-y-1.5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </p>
            <nav className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2 border-t pt-4">
        <div className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-2 text-xs font-semibold text-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>HOTEL_OWNER Access</span>
        </div>
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Booking Site</span>
        </Link>
      </div>
    </div>
  );
}

export function PartnerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authorized, setAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const user = getStoredUser();
    setAuthorized(
      Boolean(
        user && (user.role === 'HOTEL_OWNER' || user.role === 'SUPER_ADMIN'),
      ),
    );
  }, []);

  if (authorized === false) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background p-6 text-center">
        <div className="max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#111610] p-8 shadow-xl">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <h1 className="text-xl font-bold text-white">
            Partner Access Required
          </h1>
          <p className="text-sm text-zinc-400">
            Please sign in with a HOTEL_OWNER or SUPER_ADMIN account to access
            the Partner Portal.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/login"
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground"
            >
              Sign in as Partner →
            </Link>
            <Link
              href="/"
              className="rounded-full border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-300"
            >
              Back Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-muted/20 md:flex-row">
      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
        <BrandLogo href="/partner" subtitle="Partner & ERP" />
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle partner menu"
          className="rounded-lg border p-2 text-foreground hover:bg-muted"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-background p-5 shadow-xl">
            <PartnerSidebarContent
              pathname={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-background p-5 md:block">
        <PartnerSidebarContent pathname={pathname} />
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
