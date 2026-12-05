'use client';

import { useState, type FormEvent } from 'react';
import { LIMITS, MESSAGES } from '@/constants/appConstants';
import { statusChangeSchema } from '@/schemas/statusChangeSchema';
import { validate } from '@/schemas/sharedFieldSchemas';
import { submissionService, toApiError } from '@/services';
import type { FieldErrors } from '@/types/forms';
import type { SubmissionPath } from '@/types/submission';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { describedBy, Field, inputClass } from '@/components/ui/Field';
import { statusLabel, statusOptions } from '@/utils/format';

interface StatusFormProps {
  path: SubmissionPath;
  id: number;
  current: string;
  statuses: string[];
  onChanged: () => void;
}

export const StatusForm = ({ path, id, current, statuses, onChanged }: StatusFormProps) => {
  const show = useToastZustand((state) => state.show);
  const [status, setStatus] = useState(current);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { data, errors: invalid } = validate(statusChangeSchema, { status, note });
    setErrors(invalid);
    if (!data) return;
    setSaving(true);
    try {
      await submissionService.changeSubmissionStatus(path, id, {
        status: data.status,
        note: data.note || undefined,
      });
      show('success', MESSAGES.STATUS_SAVED);
      setNote('');
      onChanged();
    } catch (error) {
      const apiError = toApiError(error);
      setErrors(apiError.fieldErrors);
      show('error', apiError.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby="status-title" className="space-y-4">
      <h2 id="status-title" className="text-h3">
        Status
      </h2>
      <Field id="status-value" label="New status" error={errors.status}>
        <select
          id="status-value"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className={inputClass(Boolean(errors.status))}
        >
          {statusOptions(statuses, current).map((value) => (
            <option key={value} value={value}>
              {statusLabel(value)}
            </option>
          ))}
        </select>
      </Field>
      <Field
        id="status-note"
        label="Note (optional)"
        hint={`${note.length} of ${LIMITS.NOTE_MAX} characters`}
        error={errors.note}
      >
        <textarea
          id="status-note"
          value={note}
          rows={2}
          onChange={(event) => setNote(event.target.value)}
          aria-invalid={Boolean(errors.note)}
          aria-describedby={describedBy('status-note', true, errors.note)}
          className={inputClass(Boolean(errors.note))}
        />
      </Field>
      <Button
        type="submit"
        size="sm"
        isLoading={saving}
        loadingText="Saving…"
        disabled={status === current}
      >
        Save status
      </Button>
    </form>
  );
};
