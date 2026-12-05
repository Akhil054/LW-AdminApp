import type { CustomerResultIcon } from '@/types/customer';

export const PRODUCT_OPTIONS = [
  { value: 'mobility-management-platform', label: 'Mobility Management Platform' },
  { value: 'society-management-system', label: 'Society Management System' },
  { value: 'business-management-platform', label: 'Business Management Platform' },
  { value: 'smart-analytics-platform', label: 'Smart Analytics Platform' },
  { value: 'ai-automation-platform', label: 'AI Automation Platform' },
] as const;

export const RESULT_ICON_OPTIONS: readonly { value: CustomerResultIcon; label: string }[] = [
  { value: 'eye', label: 'Eye (visibility)' },
  { value: 'clock', label: 'Clock (time saved)' },
  { value: 'wrench', label: 'Wrench (maintenance)' },
  { value: 'receipt', label: 'Receipt (billing)' },
  { value: 'circleCheck', label: 'Check mark (done)' },
  { value: 'smartphone', label: 'Smartphone (mobile app)' },
  { value: 'boxes', label: 'Boxes (stock)' },
  { value: 'workflow', label: 'Workflow (process)' },
  { value: 'trendingUp', label: 'Rising chart (growth)' },
  { value: 'gauge', label: 'Gauge (performance)' },
  { value: 'calendarCheck', label: 'Calendar (planning)' },
  { value: 'fileText', label: 'Document (records)' },
  { value: 'bot', label: 'Bot (automation)' },
  { value: 'shieldCheck', label: 'Shield (security)' },
  { value: 'users', label: 'People (teams)' },
  { value: 'zap', label: 'Lightning (speed)' },
];

export const DEFAULT_RESULT_ICON: CustomerResultIcon = 'circleCheck';

export const CUSTOMER_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  published: 'Published',
  hidden: 'Hidden',
};

export const CUSTOMER_STATUS_TONES: Record<string, string> = {
  draft: 'bg-surface-subtle text-text-secondary',
  published: 'bg-success-bg text-success',
  hidden: 'bg-warning-bg text-warning-text',
};

export const CUSTOMER_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  INDUSTRY_MIN: 2,
  INDUSTRY_MAX: 80,
  OUTCOME_MIN: 10,
  OUTCOME_MAX: 200,
  SUMMARY_MIN: 10,
  SUMMARY_MAX: 400,
  CHALLENGE_ITEMS_MIN: 1,
  CHALLENGE_ITEMS_MAX: 5,
  CHALLENGE_ITEM_MAX: 600,
  DELIVERED_ITEMS_MIN: 1,
  DELIVERED_ITEMS_MAX: 12,
  DELIVERED_ITEM_MAX: 200,
  RESULTS_MIN: 1,
  RESULTS_MAX: 6,
  RESULT_TITLE_MAX: 80,
  RESULT_DESCRIPTION_MAX: 200,
  DISPLAY_ORDER_MAX: 999,
  LOGO_MAX_BYTES: 524_288,
} as const;

export const LOGO_ACCEPT = 'image/png,image/jpeg,image/webp';

export const CUSTOMER_MESSAGES = {
  NAME_LENGTH: `Name must be between ${CUSTOMER_LIMITS.NAME_MIN} and ${CUSTOMER_LIMITS.NAME_MAX} characters.`,
  INDUSTRY_LENGTH: `Category must be between ${CUSTOMER_LIMITS.INDUSTRY_MIN} and ${CUSTOMER_LIMITS.INDUSTRY_MAX} characters.`,
  PRODUCT_INVALID: 'Choose one of our products.',
  OUTCOME_LENGTH: `Short description must be between ${CUSTOMER_LIMITS.OUTCOME_MIN} and ${CUSTOMER_LIMITS.OUTCOME_MAX} characters.`,
  SUMMARY_LENGTH: `Case study summary must be between ${CUSTOMER_LIMITS.SUMMARY_MIN} and ${CUSTOMER_LIMITS.SUMMARY_MAX} characters.`,
  CHALLENGE_COUNT: `Add between ${CUSTOMER_LIMITS.CHALLENGE_ITEMS_MIN} and ${CUSTOMER_LIMITS.CHALLENGE_ITEMS_MAX} challenge paragraphs.`,
  CHALLENGE_ITEM_LENGTH: `Each challenge paragraph must be ${CUSTOMER_LIMITS.CHALLENGE_ITEM_MAX} characters or fewer.`,
  DELIVERED_COUNT: `Add between ${CUSTOMER_LIMITS.DELIVERED_ITEMS_MIN} and ${CUSTOMER_LIMITS.DELIVERED_ITEMS_MAX} delivered points.`,
  DELIVERED_ITEM_LENGTH: `Each delivered point must be ${CUSTOMER_LIMITS.DELIVERED_ITEM_MAX} characters or fewer.`,
  RESULTS_COUNT: `Add between ${CUSTOMER_LIMITS.RESULTS_MIN} and ${CUSTOMER_LIMITS.RESULTS_MAX} results.`,
  RESULT_TITLE_LENGTH: `Each result title must be between 1 and ${CUSTOMER_LIMITS.RESULT_TITLE_MAX} characters.`,
  RESULT_DESCRIPTION_LENGTH: `Each result description must be between 1 and ${CUSTOMER_LIMITS.RESULT_DESCRIPTION_MAX} characters.`,
  RESULT_ICON_INVALID: 'Choose an icon from the list.',
  DISPLAY_ORDER_INVALID: `Display order must be a whole number from 0 to ${CUSTOMER_LIMITS.DISPLAY_ORDER_MAX}.`,
  LOGO_TYPE: 'The logo must be a PNG, JPEG or WebP image.',
  LOGO_TOO_LARGE: `The logo must be ${CUSTOMER_LIMITS.LOGO_MAX_BYTES / 1024} KB or smaller.`,
  LOGO_UNREADABLE: 'This file could not be read. Choose another one.',
  CREATED_DRAFT: 'Draft saved. It is not on the website until you publish it.',
  CREATED_PUBLISHED: 'Customer published. The website shows it within a few minutes.',
  LOGO_UPLOAD_FAILED_AFTER_CREATE:
    'The customer was saved, but the logo could not be uploaded. Add it again below.',
  SAVED: 'Changes saved.',
  PUBLISHED: 'Customer published. The website shows it within a few minutes.',
  HIDDEN: 'Customer hidden. The website stops showing it within a few minutes.',
  MOVED_TO_DRAFT: 'Customer moved back to draft.',
  LOGO_UPLOADED: 'Logo uploaded.',
  LOGO_REMOVED: 'Logo removed. The website shows a placeholder instead.',
  CONFIRM_REMOVE_LOGO: 'Remove this logo? The website shows a placeholder instead.',
  DELETED: 'Customer deleted.',
  CONFIRM_DELETE: 'Delete this customer and its case study? This cannot be undone.',
  EMPTY: 'No customers yet.',
} as const;
