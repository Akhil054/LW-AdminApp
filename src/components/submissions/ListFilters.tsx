'use client';

import { useEffect, useState } from 'react';
import { LIMITS } from '@/constants/appConstants';
import { SORT_OPTIONS } from '@/constants/submissionConstants';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import type { TypeSummary } from '@/types/submission';
import { inputClass } from '@/components/ui/Field';
import { humanize, statusLabel } from '@/utils/format';

interface ListFiltersProps {
  type: TypeSummary;
  params: URLSearchParams;
  onChange: (changes: Record<string, string>) => void;
}

const CONTROL = inputClass(false, 'min-h-10 py-1.5 text-small');

export const ListFilters = ({ type, params, onChange }: ListFiltersProps) => {
  const [search, setSearch] = useState(params.get('search') ?? '');
  const debouncedSearch = useDebouncedValue(search.trim(), LIMITS.SEARCH_DEBOUNCE_MS);
  const currentSearch = params.get('search') ?? '';

  useEffect(() => {
    if (debouncedSearch !== currentSearch) onChange({ search: debouncedSearch });
  }, [debouncedSearch, currentSearch, onChange]);

  const select = (name: string, label: string, options: { value: string; label: string }[]) => (
    <label className="block text-small font-semibold text-text">
      {label}
      <select
        value={params.get(name) ?? ''}
        onChange={(event) => onChange({ [name]: event.target.value })}
        className={`${CONTROL} mt-1`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );

  const date = (name: 'from' | 'to', label: string) => (
    <label className="block text-small font-semibold text-text">
      {label}
      <input
        type="date"
        value={params.get(name) ?? ''}
        onChange={(event) => onChange({ [name]: event.target.value })}
        className={`${CONTROL} mt-1`}
      />
    </label>
  );

  return (
    <div className="grid gap-3 rounded-card border border-border bg-white p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
      <label className="block text-small font-semibold text-text sm:col-span-2 lg:col-span-1 xl:col-span-2">
        Search
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Name, email, phone, company, reference or type"
          maxLength={100}
          className={`${CONTROL} mt-1`}
        />
      </label>
      {select('status', 'Status', [
        { value: '', label: 'All statuses' },
        ...type.statuses.map((status) => ({ value: status, label: statusLabel(status) })),
      ])}
      {select(type.category.param, type.category.label, [
        { value: '', label: 'All' },
        ...type.category.values.map((value) => ({ value, label: humanize(value) })),
      ])}
      {date('from', 'Received from')}
      {date('to', 'Received to')}
      {select('sort', 'Sort', [...SORT_OPTIONS])}
    </div>
  );
};
