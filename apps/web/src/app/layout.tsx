import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { APP_CONSTANTS } from '@hotel/config';
import { QueryProvider } from '@/providers/query-provider';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: `${APP_CONSTANTS.APP_NAME} — Hotel Booking & Management Platform`,
  description: 'Discover and book curated hotels and stays.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#090C08',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
