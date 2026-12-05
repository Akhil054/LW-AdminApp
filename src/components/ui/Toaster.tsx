'use client';

import { useToastZustand } from '@/zustand/useToastZustand';
import { cn } from '@/utils/cn';
import { Icon } from './Icon';

export const Toaster = () => {
  const { toasts, dismiss } = useToastZustand();
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            'flex items-start gap-3 rounded-card border bg-white p-4 shadow-md',
            toast.tone === 'success' ? 'border-success' : 'border-error'
          )}
        >
          <Icon
            name={toast.tone === 'success' ? 'circleCheck' : 'circleAlert'}
            className={toast.tone === 'success' ? 'text-success' : 'text-error'}
          />
          <p className="flex-1 text-small text-text">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss message"
            className="rounded text-text-muted hover:text-text"
          >
            <Icon name="x" size={18} />
          </button>
        </div>
      ))}
    </div>
  );
};
