import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Icon } from './Icon';

export const inputClass = (hasError = false, className?: string) =>
  cn(
    'block min-h-11 w-full rounded-input border bg-white px-3.5 py-2 text-base text-text shadow-sm transition-colors placeholder:text-text-muted disabled:cursor-not-allowed disabled:bg-surface-subtle',
    hasError
      ? 'border-error'
      : 'border-text-muted hover:border-text-secondary focus-visible:border-primary',
    className
  );

export const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

interface FieldProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: string;
  hideLabel?: boolean;
  children: ReactNode;
}

export const Field = ({ id, label, hint, error, hideLabel = false, children }: FieldProps) => (
  <div>
    <label
      htmlFor={id}
      className={hideLabel ? 'sr-only' : 'mb-1.5 block text-small font-semibold text-text'}
    >
      {label}
    </label>
    {children}
    {hint && (
      <p id={`${id}-hint`} className="mt-1.5 text-small text-text-secondary">
        {hint}
      </p>
    )}
    {error && (
      <p id={`${id}-error`} className="mt-1.5 flex gap-1.5 text-small font-medium text-error">
        <Icon name="circleAlert" size={16} className="mt-0.5" />
        {error}
      </p>
    )}
  </div>
);
