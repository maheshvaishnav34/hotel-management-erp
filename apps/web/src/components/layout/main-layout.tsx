import type { ReactNode } from 'react';
import { Footer } from './footer';
import { Header } from './header';
import { MobileBottomNav } from './mobile-bottom-nav';

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col pb-20 md:pb-0">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <MobileBottomNav />
    </div>
  );
}
