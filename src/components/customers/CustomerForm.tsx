'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { CUSTOMER_LIMITS, CUSTOMER_MESSAGES, PRODUCT_OPTIONS } from '@/constants/customerConstants';
import { ROUTES } from '@/constants/routeConstants';
import { customerSchema } from '@/schemas/customerSchema';
import { validate } from '@/schemas/sharedFieldSchemas';
import { customerService, toApiError } from '@/services';
import type { Customer, CustomerInput, CustomerResult } from '@/types/customer';
import type { FieldErrors } from '@/types/forms';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { describedBy, Field, inputClass } from '@/components/ui/Field';
import type { LogoFile } from '@/utils/logoFile';
import { BulletListField } from '@/components/forms/BulletListField';
import { CustomerResultsField, emptyResult } from './CustomerResultsField';
import { LogoPicker } from './LogoPicker';

export interface CustomerFormValues {
  name: string;
  industry: string;
  productSlug: string;
  outcome: string;
  summary: string;
  challenge: string[];
  delivered: string[];
  results: CustomerResult[];
  displayOrder: string;
}

type TextField = 'name' | 'industry' | 'productSlug' | 'outcome' | 'summary' | 'displayOrder';

export const toFormValues = (customer?: Customer): CustomerFormValues => ({
  name: customer?.name ?? '',
  industry: customer?.industry ?? '',
  productSlug: customer?.productSlug ?? PRODUCT_OPTIONS[0].value,
  outcome: customer?.outcome ?? '',
  summary: customer?.summary ?? '',
  challenge: customer?.challenge ?? [''],
  delivered: customer?.delivered ?? [''],
  results: customer?.results ?? [emptyResult()],
  displayOrder: customer ? String(customer.displayOrder) : '',
});

export const toCustomerPayload = ({ displayOrder, ...values }: CustomerFormValues) => {
  const order = displayOrder.trim();
  return order === '' ? values : { ...values, displayOrder: Number(order) };
};

const controlId = (field: string) => {
  if (field === 'challenge' || field === 'delivered') return `customer-${field}-0`;
  if (field === 'results') return 'customer-results-0-title';
  return `customer-${field}`;
};

interface CustomerFormProps {
  customer?: Customer;
  readOnly?: boolean;
  onSaved?: (customer: Customer) => void;
}

export const CustomerForm = ({ customer, readOnly = false, onSaved }: CustomerFormProps) => {
  const router = useRouter();
  const show = useToastZustand((state) => state.show);
  const [values, setValues] = useState(() => toFormValues(customer));
  const [logo, setLogo] = useState<LogoFile | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<'publish' | 'draft' | 'save' | null>(null);

  const showErrors = (invalid: FieldErrors) => {
    setErrors(invalid);
    const first = Object.keys(invalid)[0];
    if (first) document.getElementById(controlId(first))?.focus();
  };

  const create = async (input: CustomerInput, status: 'draft' | 'published') => {
    const { customer: created } = await customerService.createCustomer({ ...input, status });
    show(
      'success',
      status === 'draft' ? CUSTOMER_MESSAGES.CREATED_DRAFT : CUSTOMER_MESSAGES.CREATED_PUBLISHED
    );
    if (logo) {
      try {
        await customerService.uploadCustomerLogo(created.id, logo.contentBase64);
      } catch {
        show('error', CUSTOMER_MESSAGES.LOGO_UPLOAD_FAILED_AFTER_CREATE);
      }
    }
    router.push(ROUTES.customer(created.id));
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = customer ? 'save' : submitter?.value === 'draft' ? 'draft' : 'publish';
    const { data, errors: invalid } = validate(customerSchema, toCustomerPayload(values));
    if (!data) return showErrors({ ...invalid, ...(errors.logo && { logo: errors.logo }) });
    setErrors({});
    setSaving(intent);
    try {
      const input: CustomerInput = data;
      if (customer) {
        const { customer: saved } = await customerService.updateCustomer(customer.id, input);
        show('success', CUSTOMER_MESSAGES.SAVED);
        onSaved?.(saved);
      } else {
        await create(input, intent === 'draft' ? 'draft' : 'published');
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
    id: `customer-${name}`,
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    'aria-invalid': Boolean(errors[name]),
    className: inputClass(Boolean(errors[name])),
  });
  const setList = (name: 'challenge' | 'delivered') => (items: string[]) =>
    setValues((current) => ({ ...current, [name]: items }));

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={customer ? `Edit ${customer.name}` : 'New customer'}
      className="space-y-6 rounded-card border border-border bg-white p-5"
    >
      <fieldset disabled={readOnly} className="space-y-6">
        <h2 className="text-h3">Portfolio card</h2>
        {!customer && (
          <LogoPicker
            id="customer-logo"
            src={logo?.previewUrl ?? null}
            error={errors.logo}
            onPick={(picked) => {
              setLogo(picked);
              setErrors(({ logo: _removed, ...rest }) => rest);
            }}
            onError={(message) => {
              setLogo(null);
              setErrors((current) => ({ ...current, logo: message }));
            }}
          />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="customer-name" label="Customer / project name" error={errors.name}>
            <input
              {...bind('name')}
              maxLength={CUSTOMER_LIMITS.NAME_MAX}
              aria-describedby={describedBy('customer-name', undefined, errors.name)}
            />
          </Field>
          <Field
            id="customer-industry"
            label="Category"
            hint="The badge next to the name, e.g. Mobility & vehicle rental."
            error={errors.industry}
          >
            <input
              {...bind('industry')}
              maxLength={CUSTOMER_LIMITS.INDUSTRY_MAX}
              aria-describedby={describedBy('customer-industry', true, errors.industry)}
            />
          </Field>
          <Field id="customer-productSlug" label="Product used" error={errors.productSlug}>
            <select {...bind('productSlug')}>
              {PRODUCT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          <Field
            id="customer-displayOrder"
            label={customer ? 'Display order' : 'Display order (optional)'}
            hint={
              customer
                ? 'Lower numbers come first on the website.'
                : 'Lower numbers come first. Empty: after the last customer.'
            }
            error={errors.displayOrder}
          >
            <input
              {...bind('displayOrder')}
              type="number"
              inputMode="numeric"
              min={0}
              max={CUSTOMER_LIMITS.DISPLAY_ORDER_MAX}
              aria-describedby={describedBy('customer-displayOrder', true, errors.displayOrder)}
            />
          </Field>
        </div>
        <Field
          id="customer-outcome"
          label="Short description"
          hint={`On the portfolio card, and as “Outcome” on the case study. ${values.outcome.length} of ${CUSTOMER_LIMITS.OUTCOME_MAX} characters.`}
          error={errors.outcome}
        >
          <textarea
            {...bind('outcome')}
            rows={2}
            maxLength={CUSTOMER_LIMITS.OUTCOME_MAX}
            aria-describedby={describedBy('customer-outcome', true, errors.outcome)}
          />
        </Field>

        <h2 className="border-t border-border pt-6 text-h3">Case study</h2>
        <Field
          id="customer-summary"
          label="Summary"
          hint={`The opening text under the customer’s name. ${values.summary.length} of ${CUSTOMER_LIMITS.SUMMARY_MAX} characters.`}
          error={errors.summary}
        >
          <textarea
            {...bind('summary')}
            rows={3}
            maxLength={CUSTOMER_LIMITS.SUMMARY_MAX}
            aria-describedby={describedBy('customer-summary', true, errors.summary)}
          />
        </Field>
        <BulletListField
          id="customer-challenge"
          label="The challenge"
          hint="What was going wrong before. One paragraph per box."
          items={values.challenge}
          error={errors.challenge}
          onChange={setList('challenge')}
          maxItems={CUSTOMER_LIMITS.CHALLENGE_ITEMS_MAX}
          itemMaxLength={CUSTOMER_LIMITS.CHALLENGE_ITEM_MAX}
          itemName="paragraph"
          multiline
        />
        <BulletListField
          id="customer-delivered"
          label="What we delivered"
          hint="The checklist of what we built. One point per box."
          items={values.delivered}
          error={errors.delivered}
          onChange={setList('delivered')}
          maxItems={CUSTOMER_LIMITS.DELIVERED_ITEMS_MAX}
          itemMaxLength={CUSTOMER_LIMITS.DELIVERED_ITEM_MAX}
        />
        <CustomerResultsField
          id="customer-results"
          items={values.results}
          error={errors.results}
          onChange={(results) => setValues((current) => ({ ...current, results }))}
        />
      </fieldset>

      {!readOnly && (
        <div className="flex flex-wrap gap-3 border-t border-border pt-5">
          {customer ? (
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
