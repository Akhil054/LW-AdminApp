export const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  closed: 'Done',
  rejected: 'Rejected',
};

export const STATUS_TONES: Record<string, string> = {
  new: 'bg-surface-tint text-primary-hover',
  contacted: 'bg-warning-bg text-warning-text',
  closed: 'bg-success-bg text-success',
  rejected: 'bg-error-bg text-error',
};

export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest first' },
  { value: 'createdAt', label: 'Oldest first' },
  { value: 'fullName', label: 'Name A–Z' },
  { value: 'status', label: 'Status' },
] as const;
