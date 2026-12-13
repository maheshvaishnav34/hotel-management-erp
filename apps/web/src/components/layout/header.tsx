import Link from 'next/link';
import { BrandLogo } from '@/components/shared/brand-logo';
import { MainContainer } from './main-container';
import { MobileNavigation } from './mobile-navigation';
import { HeaderAuthControls } from './header-auth-controls';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <MainContainer className="flex h-16 items-center justify-between">
        <BrandLogo href="/" />

        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <Link href="/hotels" className="text-muted-foreground transition-colors hover:text-foreground">
            Hotels
          </Link>
          <Link href="/rooms" className="text-muted-foreground transition-colors hover:text-foreground">
            Rooms
          </Link>
          <Link href="/offers" className="text-muted-foreground transition-colors hover:text-foreground">
            Offers
          </Link>
          <Link href="/admin" className="font-semibold text-primary transition-colors hover:opacity-80">
            Admin &amp; ERP
          </Link>
          <Link href="/contact" className="text-muted-foreground transition-colors hover:text-foreground">
            Contact
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            className="hidden rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm transition hover:opacity-90 lime-glow sm:inline-flex"
          >
            Live Demo
          </Link>
          <HeaderAuthControls />
        </div>

        <MobileNavigation />
      </MainContainer>
    </header>
  );
}
