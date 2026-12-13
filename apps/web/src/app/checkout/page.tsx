import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { MainLayout } from '@/components/layout/main-layout';
import { MainContainer } from '@/components/layout/main-container';

interface CheckoutPageProps {
  searchParams: Promise<{ total?: string }>;
}

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const { total } = await searchParams;
  const amount = Number(total ?? 14558);

  return (
    <MainLayout>
      <section className="py-16">
        <MainContainer className="max-w-lg">
          <div className="space-y-6 rounded-2xl border bg-background p-8 shadow-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold">Secure Checkout</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Review your final server-verified amount before completing payment.
            </p>
            <div className="rounded-xl bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">Total Payable</p>
              <p className="text-3xl font-bold">₹{amount.toLocaleString('en-IN')}</p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href="/booking/confirmation?ref=STY-8A4F2C"
                className="w-full rounded-xl bg-primary py-3 text-center text-sm font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Confirm &amp; Pay
              </Link>
              <Link
                href="/booking/failure"
                className="w-full rounded-xl border py-2.5 text-center text-xs font-medium text-muted-foreground hover:bg-muted"
              >
                Simulate Payment Failure
              </Link>
            </div>
          </div>
        </MainContainer>
      </section>
    </MainLayout>
  );
}
