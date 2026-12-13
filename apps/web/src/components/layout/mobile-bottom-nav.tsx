'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Building2, Home, Sparkles, Tag, User } from 'lucide-react';
import { getDashboardPathForRole, getStoredUser } from '@/lib/auth-client';
import { cn } from '@/lib/utils';

const MOBILE_TABS = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/hotels', label: 'Hotels', icon: Building2 },
  { href: '/offers', label: 'Offers', icon: Tag },
  { href: '/demo', label: 'Demo', icon: Sparkles },
  { href: '/login', label: 'Account', icon: User },
];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [accountHref, setAccountHref] = useState('/login');

  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      setAccountHref(getDashboardPathForRole(user.role));
    }
  }, [pathname]);

  const tabs = MOBILE_TABS.map((t) =>
    t.label === 'Account' ? { ...t, href: accountHref } : t,
  );

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#090C08]/95 backdrop-blur-lg md:hidden"
    >
      <div className="grid grid-cols-5 items-center px-1 py-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === '/'
              ? pathname === '/'
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition',
                active
                  ? 'text-[#C6FF00]'
                  : 'text-zinc-400 hover:text-white',
              )}
            >
              <Icon
                className={cn(
                  'h-5 w-5',
                  active && 'drop-shadow-[0_0_8px_rgba(198,255,0,0.6)]',
                )}
              />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
