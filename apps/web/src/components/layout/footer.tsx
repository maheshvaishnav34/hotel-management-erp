import Link from 'next/link';
import { APP_CONSTANTS } from '@hotel/config';
import { BrandLogo } from '@/components/shared/brand-logo';
import { MainContainer } from './main-container';

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <MainContainer className="py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <BrandLogo href="/" />
            <p className="text-sm text-muted-foreground">
              Curated hotels, boutique resorts, and seamless stays across India&apos;s finest destinations.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Explore</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/hotels" className="hover:text-foreground">All Hotels</Link></li>
              <li><Link href="/rooms" className="hover:text-foreground">Luxury Rooms</Link></li>
              <li><Link href="/about" className="hover:text-foreground">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-foreground">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">For Partners</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/partner" className="hover:text-foreground">Partner Portal</Link></li>
              <li><Link href="/partner/onboarding" className="hover:text-foreground">List Your Property</Link></li>
              <li><Link href="/partner/bookings" className="hover:text-foreground">Manage Bookings</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">Support</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>24/7 Concierge: +91 800-123-4567</li>
              <li>support@stayease.example.com</li>
              <li>Instant Confirmation &amp; Free Cancellation</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>&copy; {new Date().getFullYear()} {APP_CONSTANTS.APP_NAME}. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/about" className="hover:text-foreground">Privacy Policy</Link>
            <Link href="/about" className="hover:text-foreground">Terms of Service</Link>
          </div>
        </div>
      </MainContainer>
    </footer>
  );
}
