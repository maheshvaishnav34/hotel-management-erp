'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeft,
  BarChart3,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileText,
  LayoutDashboard,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { getStoredUser } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

const ADMIN_GROUPS = [
  {
    label: 'Platform & Bookings',
    items: [
      { href: '/admin', label: 'Overview', icon: LayoutDashboard },
      { href: '/admin/hotels', label: 'Hotels & Rooms', icon: Building2 },
      { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/admin/users', label: 'Customers & Partners', icon: Users },
      { href: '/admin/payments', label: 'Payments & Refunds', icon: CreditCard },
      { href: '/admin/coupons', label: 'Coupons & Offers', icon: Tag },
      { href: '/admin/audit-logs', label: 'Audit Logs', icon: FileText },
    ],
  },
  {
    label: 'Hotel ERP Operations',
    items: [
      { href: '/admin/front-desk', label: 'Front Desk & Guests', icon: ClipboardList },
      { href: '/admin/housekeeping', label: 'Housekeeping', icon: Sparkles },
      { href: '/admin/restaurant', label: 'Restaurant & POS', icon: UtensilsCrossed },
      { href: '/admin/inventory', label: 'Inventory', icon: Package },
      { href: '/admin/staff', label: 'Staff & HR', icon: Users },
      { href: '/admin/reports', label: 'Reports & Export', icon: BarChart3 },
      { href: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
];

function SidebarContent({
  pathname,
  role,
  onNavigate,
}: {
  pathname: string;
  role?: string;
  onNavigate?: () => void;
}) {
  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);

  const visibleGroups =
    role === 'HOTEL_OWNER'
      ? ADMIN_GROUPS.filter((g) => g.label === 'Hotel ERP Operations')
      : ADMIN_GROUPS;

  return (
    <div className="flex h-full flex-col">
      <BrandLogo href={role === 'HOTEL_OWNER' ? '/partner' : '/admin'} subtitle="Admin & ERP" className="mb-6" />

      <div className="flex-1 space-y-6 overflow-y-auto pr-1">
        {visibleGroups.map((group) => (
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
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <span>{role === 'HOTEL_OWNER' ? 'HOTEL_OWNER Access' : 'SUPER_ADMIN Access'}</span>
        </div>
        {role === 'HOTEL_OWNER' && (
          <Link
            href="/partner"
            onClick={onNavigate}
            className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-primary hover:bg-muted"
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>Partner Portal</span>
          </Link>
        )}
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

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [role, setRole] = useState<string | undefined>(undefined);

  useEffect(() => {
    setRole(getStoredUser()?.role);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-muted/20 md:flex-row">
      {/* Mobile Top Bar */}
      <header className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
        <BrandLogo href="/admin" subtitle="Admin & ERP" />
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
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
            <SidebarContent
              pathname={pathname}
              role={role}
              onNavigate={() => setMobileOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-background p-5 md:block">
        <SidebarContent pathname={pathname} role={role} />
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
