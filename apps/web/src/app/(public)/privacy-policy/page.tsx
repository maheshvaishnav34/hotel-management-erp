import type { Metadata } from 'next';
import { PolicyDocument } from '@/components/shared/policy-document';

export const metadata: Metadata = {
  title: 'Privacy Policy | StayEase',
  description: 'How StayEase collects, uses, and protects your personal information.',
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyDocument
      title="Privacy Policy"
      updatedAt="December 2026"
      intro="We respect your privacy and are committed to protecting the personal information you share when booking stays on StayEase."
      sections={[
        {
          heading: '1. Information We Collect',
          body: 'We collect your name, email address, phone number, and booking preferences to process reservations and provide guest support.',
        },
        {
          heading: '2. How We Use Your Data',
          body: 'Your information is used solely to confirm bookings, communicate stay updates, and improve platform reliability.',
        },
        {
          heading: '3. Data Security',
          body: 'All sensitive data is encrypted in transit and at rest. We never sell personal data to third parties.',
        },
      ]}
    />
  );
}
