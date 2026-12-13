'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  BedDouble,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  Sparkles,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { cn } from '@/lib/utils';

const ERP_LINKS = [
  { href: '/erp', label: 'ERP Overview', icon: LayoutDashboard },
  { href: '/erp/reservations', label: 'Reservations', icon: CalendarCheck },
  { href: '/erp/front-desk', label: 'Front Desk', icon: ClipboardList },
  { href: '/erp/rooms', label: 'Rooms & Branches', icon: BedDouble },
  { href: '/erp/housekeeping', label: 'Housekeeping', icon: Sparkles },
  { href: '/erp/restaurant', label: 'Restaurant & POS', icon: UtensilsCrossed },
  { href: '/erp/inventory', label: 'Inventory', icon: Package },
  { href: '/erp/staff', label: 'Staff & HR', icon: Users },
  { href: '/erp/accounting', label: 'Accounting', icon: CreditCard },
  { href: '/erp/reports', label: 'Reports', icon: BarChart3 },
  { href: '/erp/settings', label: 'Settings', icon: Settings },
];

export function ErpShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContent = (
    <>
      <BrandLogo
        href="/erp"
        subtitle="Operations Suite"
        className="mb-6 px-2"
      />

      <nav className="flex-1 space-y-1">
        {ERP_LINKS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                active
                  ? 'bg-lime-400 font-semibold text-zinc-950'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-zinc-800 pt-4">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Booking Site</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 p-4 lg:flex">
        {navContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 bg-black/70 lg:hidden" onClick={() => setMobileOpen(false)}>
          <aside
            className="flex h-full w-64 flex-col border-r border-zinc-800 bg-zinc-950 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </aside>
        </div>
      ) : null}

      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((p) => !p)}
              aria-label="Toggle ERP menu"
              className="rounded-lg border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-900 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium text-zinc-400">
              Unified Platform / <span className="text-lime-400">ERP</span>
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              href="/admin"
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-900"
            >
              Admin
            </Link>
            <Link
              href="/partner"
              className="rounded-lg border border-zinc-800 px-3 py-1.5 text-zinc-300 hover:bg-zinc-900"
            >
              Partner
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
