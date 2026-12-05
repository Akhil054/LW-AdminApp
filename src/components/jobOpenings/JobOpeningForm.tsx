'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_LIMITS,
  JOB_MESSAGES,
  WORK_MODE_OPTIONS,
} from '@/constants/jobOpeningConstants';
import { ROUTES } from '@/constants/routeConstants';
import { jobOpeningSchema } from '@/schemas/jobOpeningSchema';
import { validate } from '@/schemas/sharedFieldSchemas';
import { jobOpeningService, toApiError } from '@/services';
import type { FieldErrors } from '@/types/forms';
import type { JobOpening, JobOpeningInput } from '@/types/jobOpening';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { describedBy, Field, inputClass } from '@/components/ui/Field';
import { BulletListField } from '@/components/forms/BulletListField';

export interface JobOpeningFormValues {
  title: string;
  headline: string;
  requirements: string[];
  responsibilities: string[];
  experienceMinYears: string;
  experienceMaxYears: string;
  employmentType: string;
  workMode: string;
  location: string;
  applicationDeadline: string;
}

type TextField = Exclude<keyof JobOpeningFormValues, 'requirements' | 'responsibilities'>;
const LIST_FIELDS = new Set(['requirements', 'responsibilities']);

export const toFormValues = (opening?: JobOpening): JobOpeningFormValues => ({
  title: opening?.title ?? '',
  headline: opening?.headline ?? '',
  requirements: opening?.requirements ?? [''],
  responsibilities: opening?.responsibilities ?? [''],
  experienceMinYears: String(opening?.experienceMinYears ?? 0),
  experienceMaxYears:
    opening?.experienceMaxYears === null || opening?.experienceMaxYears === undefined
      ? ''
      : String(opening.experienceMaxYears),
  employmentType: opening?.employmentType ?? 'full_time',
  workMode: opening?.workMode ?? 'onsite',
  location: opening?.location ?? '',
  applicationDeadline: opening?.applicationDeadline ?? '',
});

const toYears = (value: string) => (value.trim() === '' ? Number.NaN : Number(value));

export const toJobOpeningPayload = (values: JobOpeningFormValues) => ({
  ...values,
  experienceMinYears: toYears(values.experienceMinYears),
  experienceMaxYears:
    values.experienceMaxYears.trim() === '' ? null : toYears(values.experienceMaxYears),
  applicationDeadline: values.applicationDeadline.trim() || null,
});

const controlId = (field: string) => (LIST_FIELDS.has(field) ? `job-${field}-0` : `job-${field}`);

interface JobOpeningFormProps {
  opening?: JobOpening;
  readOnly?: boolean;
  onSaved?: (opening: JobOpening) => void;
}

export const JobOpeningForm = ({ opening, readOnly = false, onSaved }: JobOpeningFormProps) => {
  const router = useRouter();
  const show = useToastZustand((state) => state.show);
  const [values, setValues] = useState(() => toFormValues(opening));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<'publish' | 'draft' | 'save' | null>(null);

  const showErrors = (invalid: FieldErrors) => {
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) document.getElementById(controlId(first))?.focus();
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = opening ? 'save' : submitter?.value === 'draft' ? 'draft' : 'publish';
    const { data, errors: invalid } = validate(jobOpeningSchema, toJobOpeningPayload(values));
    if (!data) return showErrors(invalid);
    setErrors({});
    setSaving(intent);
    try {
      const input: JobOpeningInput = data;
      if (opening) {
        const { opening: saved } = await jobOpeningService.updateJobOpening(opening.id, input);
        show('success', JOB_MESSAGES.SAVED);
        onSaved?.(saved);
      } else {
        const status = intent === 'draft' ? 'draft' : 'published';
        const { opening: created } = await jobOpeningService.createJobOpening({ ...input, status });
        show(
          'success',
          status === 'draft' ? JOB_MESSAGES.CREATED_DRAFT : JOB_MESSAGES.CREATED_PUBLISHED
        );
        router.push(ROUTES.jobOpening(created.id));
      }
    } catch (caught) {
      const apiError = toApiError(caught);
      showErrors(apiError.fieldErrors);
      show('error', apiError.message);
    } finally {
      setSaving(null);
    }
  };

  const bind = (name: TextField) => ({
    id: `job-${name}`,
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    'aria-invalid': Boolean(errors[name]),
    className: inputClass(Boolean(errors[name])),
  });
  const setList = (name: 'requirements' | 'responsibilities') => (items: string[]) =>
    setValues((current) => ({ ...current, [name]: items }));

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={opening ? `Edit ${opening.title}` : 'New job opening'}
      className="space-y-6 rounded-card border border-border bg-white p-5"
    >
      <fieldset disabled={readOnly} className="space-y-6">
        <Field id="job-title" label="Job title" error={errors.title}>
          <input
            {...bind('title')}
            maxLength={JOB_LIMITS.TITLE_MAX}
            aria-describedby={describedBy('job-title', undefined, errors.title)}
          />
        </Field>
        <Field
          id="job-headline"
          label="Headline (the role's objective)"
          hint={`Shown on the job card. ${values.headline.length} of ${JOB_LIMITS.HEADLINE_MAX} characters.`}
          error={errors.headline}
        >
          <textarea
            {...bind('headline')}
            rows={2}
            maxLength={JOB_LIMITS.HEADLINE_MAX}
            aria-describedby={describedBy('job-headline', true, errors.headline)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="job-employmentType" label="Type" error={errors.employmentType}>
            <select {...bind('employmentType')}>
              {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="job-workMode" label="Work mode" error={errors.workMode}>
            <select {...bind('workMode')}>
              {WORK_MODE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field id="job-location" label="Location" error={errors.location}>
            <input
              {...bind('location')}
              maxLength={JOB_LIMITS.LOCATION_MAX}
              placeholder="Bengaluru, India"
              aria-describedby={describedBy('job-location', undefined, errors.location)}
            />
          </Field>
          <Field
            id="job-applicationDeadline"
            label="Apply by (optional)"
            hint="Open through this day (India time). Empty: open until you close it."
            error={errors.applicationDeadline}
          >
            <input
              {...bind('applicationDeadline')}
              type="date"
              aria-describedby={describedBy(
                'job-applicationDeadline',
                true,
                errors.applicationDeadline
              )}
            />
          </Field>
          <Field
            id="job-experienceMinYears"
            label="Minimum experience (years)"
            hint="0 for freshers."
            error={errors.experienceMinYears}
          >
            <input
              {...bind('experienceMinYears')}
              type="number"
              inputMode="numeric"
              min={0}
              max={JOB_LIMITS.EXPERIENCE_YEARS_MAX}
              aria-describedby={describedBy(
                'job-experienceMinYears',
                true,
                errors.experienceMinYears
              )}
            />
          </Field>
          <Field
            id="job-experienceMaxYears"
            label="Maximum experience (years, optional)"
            hint="Empty means “or more”, e.g. 5+ years."
            error={errors.experienceMaxYears}
          >
            <input
              {...bind('experienceMaxYears')}
              type="number"
              inputMode="numeric"
              min={0}
              max={JOB_LIMITS.EXPERIENCE_YEARS_MAX}
              aria-describedby={describedBy(
                'job-experienceMaxYears',
                true,
                errors.experienceMaxYears
              )}
            />
          </Field>
        </div>

        <BulletListField
          id="job-requirements"
          label="Requirements"
          hint="Skills and qualifications a candidate needs. One point per box."
          items={values.requirements}
          error={errors.requirements}
          onChange={setList('requirements')}
        />
        <BulletListField
          id="job-responsibilities"
          label="Responsibilities"
          hint="What the person will do in this role. One point per box."
          items={values.responsibilities}
          error={errors.responsibilities}
          onChange={setList('responsibilities')}
        />
      </fieldset>

      {!readOnly && (
        <div className="flex flex-wrap gap-3 border-t border-border pt-5">
          {opening ? (
            <Button type="submit" isLoading={saving === 'save'} loadingText="Saving…">
              Save changes
            </Button>
          ) : (
            <>
              <Button
                type="submit"
                value="publish"
                isLoading={saving === 'publish'}
                disabled={saving !== null}
                loadingText="Publishing…"
              >
                Publish
              </Button>
              <Button
                type="submit"
                value="draft"
                variant="secondary"
                isLoading={saving === 'draft'}
                disabled={saving !== null}
                loadingText="Saving…"
              >
                Save as draft
              </Button>
            </>
          )}
        </div>
      )}
    </form>
  );
};
