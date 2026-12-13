import type { Metadata } from 'next';
import { PolicyDocument } from '@/components/shared/policy-document';

export const metadata: Metadata = {
  title: 'Terms & Conditions | StayEase',
  description: 'Terms governing the use of the StayEase hotel booking platform.',
};

export default function TermsPage() {
  return (
    <PolicyDocument
      title="Terms & Conditions"
      updatedAt="December 2026"
      intro="By accessing or booking through StayEase, you agree to the following terms and conditions."
      sections={[
        {
          heading: '1. Booking & Check-in',
          body: 'Guests must present a valid government-issued photo ID at check-in. Minimum check-in age is 18 years.',
        },
        {
          heading: '2. Pricing & Taxes',
          body: 'Displayed rates are per room, per night, excluding applicable local taxes unless stated otherwise.',
        },
        {
          heading: '3. Platform Role',
          body: 'StayEase acts as a booking facilitator between guests and verified hotel partners.',
        },
      ]}
    />
  );
}
