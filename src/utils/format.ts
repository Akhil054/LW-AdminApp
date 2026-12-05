import { STATUS_LABELS } from '@/constants/submissionConstants';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'UTC' });

export const humanize = (value: string): string => {
  const words = value.replace(/[-_]+/g, ' ').trim().toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

export const fieldLabel = (key: string): string =>
  humanize(key.replace(/([a-z])([A-Z])/g, '$1 $2'));

export const statusLabel = (status: string): string => STATUS_LABELS[status] ?? humanize(status);

export const statusOptions = (statuses: string[], current: string): string[] =>
  statuses.filter((status) => status !== 'new' || status === current);

export const formatDateTime = (iso: string): string => dateTime.format(new Date(iso));

export const formatDate = (isoDate: string): string =>
  dateOnly.format(new Date(`${isoDate}T00:00:00Z`));

export const formatExperience = (min: number, max: number | null): string => {
  if (max === null) return `${min}+ years`;
  if (max === 0) return 'Freshers';
  if (min === max) return `${min} ${min === 1 ? 'year' : 'years'}`;
  return `${min}–${max} years`;
};

export const optionLabel = (
  options: readonly { value: string; label: string }[],
  value: string
): string => options.find((option) => option.value === value)?.label ?? humanize(value);
