import type { IconName } from '@/components/ui/Icon';
import type { SubmissionPath } from '@/types/submission';

export const SUBMISSION_NAV: readonly { path: SubmissionPath; label: string; icon: IconName }[] = [
  { path: 'demo-requests', label: 'Demo Requests', icon: 'calendarCheck' },
  { path: 'contact-enquiries', label: 'Contact Enquiries', icon: 'mail' },
  { path: 'job-applications', label: 'Job Applications', icon: 'briefcase' },
];

export const JOB_OPENINGS_NAV = {
  label: 'Job Openings',
  icon: 'clipboardList',
} as const satisfies { label: string; icon: IconName };

export const CUSTOMERS_NAV = {
  label: 'Customers',
  icon: 'building',
} as const satisfies { label: string; icon: IconName };
