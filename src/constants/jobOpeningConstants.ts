export const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'full_time', label: 'Full-time' },
  { value: 'internship', label: 'Internship' },
] as const;

export const WORK_MODE_OPTIONS = [
  { value: 'onsite', label: 'On-site' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'remote', label: 'Remote' },
] as const;

export const JOB_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  published: 'Published',
  closed: 'Closed',
  expired: 'Expired',
};

export const JOB_STATUS_TONES: Record<string, string> = {
  draft: 'bg-surface-subtle text-text-secondary',
  published: 'bg-success-bg text-success',
  closed: 'bg-error-bg text-error',
  expired: 'bg-warning-bg text-warning-text',
};

export const JOB_LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 120,
  HEADLINE_MIN: 10,
  HEADLINE_MAX: 300,
  LOCATION_MIN: 2,
  LOCATION_MAX: 100,
  LIST_ITEMS_MIN: 1,
  LIST_ITEMS_MAX: 20,
  LIST_ITEM_MAX: 300,
  EXPERIENCE_YEARS_MAX: 40,
} as const;

export const JOB_MESSAGES = {
  TITLE_LENGTH: `Title must be between ${JOB_LIMITS.TITLE_MIN} and ${JOB_LIMITS.TITLE_MAX} characters.`,
  HEADLINE_LENGTH: `Headline must be between ${JOB_LIMITS.HEADLINE_MIN} and ${JOB_LIMITS.HEADLINE_MAX} characters.`,
  LOCATION_LENGTH: `Location must be between ${JOB_LIMITS.LOCATION_MIN} and ${JOB_LIMITS.LOCATION_MAX} characters.`,
  LIST_COUNT: `Add between ${JOB_LIMITS.LIST_ITEMS_MIN} and ${JOB_LIMITS.LIST_ITEMS_MAX} points.`,
  LIST_ITEM_LENGTH: `Each point must be ${JOB_LIMITS.LIST_ITEM_MAX} characters or fewer.`,
  EXPERIENCE_MIN: `Minimum experience must be a whole number of years from 0 to ${JOB_LIMITS.EXPERIENCE_YEARS_MAX}.`,
  EXPERIENCE_MAX: `Maximum experience must be a whole number of years, at least the minimum and at most ${JOB_LIMITS.EXPERIENCE_YEARS_MAX}.`,
  EMPLOYMENT_TYPE: 'Choose full-time or internship.',
  WORK_MODE: 'Choose on-site, hybrid or remote.',
  DEADLINE_INVALID: 'Enter the deadline as a real date (YYYY-MM-DD).',
  CREATED_DRAFT: 'Draft saved. It is not on the website until you publish it.',
  CREATED_PUBLISHED: 'Opening published. The website shows it within a few minutes.',
  SAVED: 'Changes saved.',
  PUBLISHED: 'Opening published. The website shows it within a few minutes.',
  CLOSED: 'Opening closed. The website stops showing it within a few minutes.',
  MOVED_TO_DRAFT: 'Opening moved back to draft.',
  DELETED: 'Opening deleted.',
  CONFIRM_DELETE: 'Delete this opening? This cannot be undone.',
  EMPTY: 'No job openings yet.',
} as const;
