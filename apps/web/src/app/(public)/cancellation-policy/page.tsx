import type { Metadata } from 'next';
import { PolicyDocument } from '@/components/shared/policy-document';

export const metadata: Metadata = {
  title: 'Cancellation Policy | StayEase',
  description: 'Flexible cancellation and refund guidelines for StayEase bookings.',
};

export default function CancellationPolicyPage() {
  return (
    <PolicyDocument
      title="Cancellation Policy"
      updatedAt="December 2026"
      intro="We aim to keep your travel plans flexible with clear, transparent cancellation terms."
      sections={[
        {
          heading: '1. Free Cancellation Window',
          body: 'Standard bookings may be cancelled free of charge up to 24 hours before the scheduled check-in time.',
        },
        {
          heading: '2. Late Cancellations & No-Shows',
          body: 'Cancellations within 24 hours of check-in or no-shows may incur a charge equivalent to the first night stay.',
        },
        {
          heading: '3. Refund Timeline',
          body: 'Eligible refunds are processed to your original payment method within 5–7 business days.',
        },
      ]}
    />
  );
}
