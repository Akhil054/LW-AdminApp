import { STATUS_TONES } from '@/constants/submissionConstants';
import { cn } from '@/utils/cn';
import { statusLabel } from '@/utils/format';

interface StatusChipProps {
  status: string;
  labels?: Record<string, string>;
  tones?: Record<string, string>;
}

export const StatusChip = ({ status, labels, tones = STATUS_TONES }: StatusChipProps) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full px-2.5 py-0.5 text-small font-semibold whitespace-nowrap',
      tones[status] ?? 'bg-surface-subtle text-text-secondary'
    )}
  >
    {labels?.[status] ?? statusLabel(status)}
  </span>
);
