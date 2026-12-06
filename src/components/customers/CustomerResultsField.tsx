'use client';

import { flushSync } from 'react-dom';
import {
  CUSTOMER_LIMITS,
  DEFAULT_RESULT_ICON,
  RESULT_ICON_OPTIONS,
} from '@/constants/customerConstants';
import type { CustomerResult, CustomerResultIcon } from '@/types/customer';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';

export const emptyResult = (): CustomerResult => ({
  title: '',
  description: '',
  icon: DEFAULT_RESULT_ICON,
});

interface CustomerResultsFieldProps {
  id: string;
  items: CustomerResult[];
  error?: string;
  onChange: (items: CustomerResult[]) => void;
}

const LABEL = 'mb-1 block text-small font-semibold text-text';

export const CustomerResultsField = ({ id, items, error, onChange }: CustomerResultsFieldProps) => {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const set = (index: number, changes: Partial<CustomerResult>) =>
    onChange(items.map((item, current) => (current === index ? { ...item, ...changes } : item)));
  const remove = (index: number) => onChange(items.filter((_, current) => current !== index));

  return (
    <fieldset aria-describedby={[hintId, error && errorId].filter(Boolean).join(' ')}>
      <legend className="mb-1.5 block text-small font-semibold text-text">Results</legend>
      <p id={hintId} className="mb-2 text-small text-text-secondary">
        The cards under “The results” on the case study. Use what changed for the customer, not
        figures they have not approved.
      </p>
      <ol className="space-y-3">
        {items.map((item, index) => {
          const rowId = `${id}-${index}`;
          return (
            <li key={index}>
              <fieldset className="relative space-y-3 rounded-input border border-border p-4 pt-5">
                <legend
                  id={`${rowId}-legend`}
                  className="float-left text-small font-semibold text-text"
                >
                  Result {index + 1}
                </legend>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  disabled={items.length === 1}
                  aria-label={`Remove result ${index + 1}`}
                  className="absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-full bg-surface-subtle text-text-secondary shadow-neu transition-shadow hover:text-error hover:shadow-neu-hover active:shadow-neu-inset disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  <Icon name="trash" size={18} />
                </button>
                <div className="clear-left pt-6">
                  <label id={`${rowId}-title-label`} htmlFor={`${rowId}-title`} className={LABEL}>
                    Title
                  </label>
                  <input
                    id={`${rowId}-title`}
                    aria-labelledby={`${rowId}-legend ${rowId}-title-label`}
                    value={item.title}
                    maxLength={CUSTOMER_LIMITS.RESULT_TITLE_MAX}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => set(index, { title: event.target.value })}
                    className={inputClass(Boolean(error))}
                  />
                </div>
                <div>
                  <label
                    id={`${rowId}-description-label`}
                    htmlFor={`${rowId}-description`}
                    className={LABEL}
                  >
                    Description
                  </label>
                  <textarea
                    id={`${rowId}-description`}
                    aria-labelledby={`${rowId}-legend ${rowId}-description-label`}
                    value={item.description}
                    rows={2}
                    maxLength={CUSTOMER_LIMITS.RESULT_DESCRIPTION_MAX}
                    aria-invalid={Boolean(error)}
                    onChange={(event) => set(index, { description: event.target.value })}
                    className={inputClass(Boolean(error))}
                  />
                </div>
                <div>
                  <label id={`${rowId}-icon-label`} htmlFor={`${rowId}-icon`} className={LABEL}>
                    Icon
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-input bg-surface-tint text-primary">
                      <Icon name={item.icon} size={20} />
                    </span>
                    <select
                      id={`${rowId}-icon`}
                      aria-labelledby={`${rowId}-legend ${rowId}-icon-label`}
                      value={item.icon}
                      onChange={(event) =>
                        set(index, { icon: event.target.value as CustomerResultIcon })
                      }
                      className={inputClass(false)}
                    >
                      {RESULT_ICON_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>
      <Button
        variant="link"
        size="sm"
        icon="plus"
        className="mt-2"
        disabled={items.length >= CUSTOMER_LIMITS.RESULTS_MAX}
        onClick={() => {
          flushSync(() => onChange([...items, emptyResult()]));
          document.getElementById(`${id}-${items.length}-title`)?.focus();
        }}
      >
        Add result
      </Button>
      {error && (
        <p id={errorId} className="mt-1.5 flex gap-1.5 text-small font-medium text-error">
          <Icon name="circleAlert" size={16} className="mt-0.5" />
          {error}
        </p>
      )}
    </fieldset>
  );
};
