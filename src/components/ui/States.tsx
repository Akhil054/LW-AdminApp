import { MESSAGES } from '@/constants/appConstants';
import { Button } from './Button';
import { Icon } from './Icon';

export const TableSkeleton = ({ rows = 5 }: { rows?: number }) => (
  <div aria-hidden="true" className="space-y-3 p-4">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="h-10 animate-pulse rounded-input bg-surface-subtle" />
    ))}
  </div>
);

export const EmptyState = ({ message = MESSAGES.EMPTY_LIST }: { message?: string }) => (
  <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-text-secondary">
    <Icon name="inbox" size={32} className="text-text-muted" />
    <p>{message}</p>
  </div>
);

export const ErrorState = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
  <div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
    <Icon name="circleAlert" size={32} className="text-error" />
    <p className="text-text">
      {MESSAGES.LOAD_FAILED} {message}
    </p>
    <Button variant="secondary" size="sm" icon="retry" onClick={onRetry}>
      Try again
    </Button>
  </div>
);
