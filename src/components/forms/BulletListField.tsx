'use client';

import { flushSync } from 'react-dom';
import { JOB_LIMITS } from '@/constants/jobOpeningConstants';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';

interface BulletListFieldProps {
  id: string;
  label: string;
  hint: string;
  items: string[];
  error?: string;
  onChange: (items: string[]) => void;
  maxItems?: number;
  itemMaxLength?: number;
  itemName?: string;
  multiline?: boolean;
}

export const BulletListField = ({
  id,
  label,
  hint,
  items,
  error,
  onChange,
  maxItems = JOB_LIMITS.LIST_ITEMS_MAX,
  itemMaxLength = JOB_LIMITS.LIST_ITEM_MAX,
  itemName = 'point',
  multiline = false,
}: BulletListFieldProps) => {
  const describedBy = [`${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');
  const setItem = (index: number, value: string) =>
    onChange(items.map((item, current) => (current === index ? value : item)));
  const remove = (index: number) => onChange(items.filter((_, current) => current !== index));

  return (
    <fieldset aria-describedby={describedBy}>
      <legend className="mb-1.5 block text-small font-semibold text-text">{label}</legend>
      <p id={`${id}-hint`} className="mb-2 text-small text-text-secondary">
        {hint}
      </p>
      <ol className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-2">
            {multiline ? (
              <textarea
                id={`${id}-${index}`}
                value={item}
                rows={3}
                maxLength={itemMaxLength}
                aria-label={`${label}, ${itemName} ${index + 1}`}
                aria-invalid={Boolean(error)}
                onChange={(event) => setItem(index, event.target.value)}
                className={inputClass(Boolean(error))}
              />
            ) : (
              <input
                id={`${id}-${index}`}
                value={item}
                maxLength={itemMaxLength}
                aria-label={`${label}, ${itemName} ${index + 1}`}
                aria-invalid={Boolean(error)}
                onChange={(event) => setItem(index, event.target.value)}
                className={inputClass(Boolean(error))}
              />
            )}
            <button
              type="button"
              onClick={() => remove(index)}
              disabled={items.length === 1}
              aria-label={`Remove ${label.toLowerCase()} ${itemName} ${index + 1}`}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-subtle text-text-secondary shadow-neu transition-shadow hover:text-error hover:shadow-neu-hover active:shadow-neu-inset disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
            >
              <Icon name="trash" size={18} />
            </button>
          </li>
        ))}
      </ol>
      <Button
        variant="link"
        size="sm"
        icon="plus"
        className="mt-2"
        aria-label={`Add ${itemName} to ${label.toLowerCase()}`}
        disabled={items.length >= maxItems}
        onClick={() => {
          flushSync(() => onChange([...items, '']));
          document.getElementById(`${id}-${items.length}`)?.focus();
        }}
      >
        Add {itemName}
      </Button>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex gap-1.5 text-small font-medium text-error">
          <Icon name="circleAlert" size={16} className="mt-0.5" />
          {error}
        </p>
      )}
    </fieldset>
  );
};
