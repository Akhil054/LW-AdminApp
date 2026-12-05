'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import {
  CUSTOMER_MESSAGES,
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_TONES,
} from '@/constants/customerConstants';
import { CUSTOMERS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useApi } from '@/hooks/useApi';
import { customerService, toApiError } from '@/services';
import type { Customer, CustomerStatus } from '@/types/customer';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { ErrorState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTime } from '@/utils/format';
import type { LogoFile } from '@/utils/logoFile';
import { CustomerForm } from './CustomerForm';
import { LogoPicker } from './LogoPicker';

const PANEL = 'rounded-card border border-border bg-white p-5';

const STATUS_ACTIONS: Record<CustomerStatus, [CustomerStatus, string, string][]> = {
  draft: [['published', 'Publish', CUSTOMER_MESSAGES.PUBLISHED]],
  published: [['hidden', 'Hide from website', CUSTOMER_MESSAGES.HIDDEN]],
  hidden: [
    ['published', 'Publish again', CUSTOMER_MESSAGES.PUBLISHED],
    ['draft', 'Move to draft', CUSTOMER_MESSAGES.MOVED_TO_DRAFT],
  ],
};

const STATUS_HELP: Record<CustomerStatus, string> = {
  draft: 'Not on the website.',
  published: 'On the website’s Our Customers page, with its case study.',
  hidden: 'Taken off the website. Publish it again at any time.',
};

interface PanelProps {
  customer: Customer;
  canEdit: boolean;
  onChanged: (customer: Customer) => void;
}

const StatusPanel = ({ customer, canEdit, onChanged }: PanelProps) => {
  const router = useRouter();
  const show = useToastZustand((state) => state.show);
  const [busy, setBusy] = useState<string | null>(null);

  const changeStatus = async (target: CustomerStatus, message: string) => {
    setBusy(target);
    try {
      const { customer: updated } = await customerService.changeCustomerStatus(customer.id, target);
      show('success', message);
      onChanged(updated);
    } catch (caught) {
      show('error', toApiError(caught).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!window.confirm(CUSTOMER_MESSAGES.CONFIRM_DELETE)) return;
    setBusy('delete');
    try {
      await customerService.deleteCustomer(customer.id);
      show('success', CUSTOMER_MESSAGES.DELETED);
      router.push(ROUTES.CUSTOMERS);
    } catch (caught) {
      show('error', toApiError(caught).message);
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="customer-status-title" className={`${PANEL} space-y-4`}>
      <h2 id="customer-status-title" className="text-h3">
        Status
      </h2>
      <div className="space-y-1">
        <StatusChip
          status={customer.status}
          labels={CUSTOMER_STATUS_LABELS}
          tones={CUSTOMER_STATUS_TONES}
        />
        <p className="text-small text-text-secondary">{STATUS_HELP[customer.status]}</p>
      </div>
      {canEdit && (
        <div className="flex flex-wrap gap-3">
          {STATUS_ACTIONS[customer.status].map(([target, label, message], index) => (
            <Button
              key={target}
              size="sm"
              variant={index === 0 ? 'primary' : 'secondary'}
              isLoading={busy === target}
              disabled={busy !== null}
              onClick={() => changeStatus(target, message)}
            >
              {label}
            </Button>
          ))}
          {customer.status !== 'published' && (
            <Button
              size="sm"
              variant="secondary"
              icon="trash"
              isLoading={busy === 'delete'}
              disabled={busy !== null}
              onClick={remove}
            >
              Delete
            </Button>
          )}
        </div>
      )}
      <dl className="space-y-3 border-t border-border pt-4 text-small">
        <div>
          <dt className="font-semibold text-text-secondary">Website id</dt>
          <dd className="font-mono">{customer.slug}</dd>
        </div>
        {customer.publishedAt && (
          <div>
            <dt className="font-semibold text-text-secondary">First published</dt>
            <dd>{formatDateTime(customer.publishedAt)}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-text-secondary">Last changed</dt>
          <dd>{formatDateTime(customer.updatedAt)}</dd>
        </div>
      </dl>
    </section>
  );
};

const LogoPanel = ({ customer, canEdit, onChanged }: PanelProps) => {
  const show = useToastZustand((state) => state.show);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<{ customer: Customer }>, message: string) => {
    setBusy(true);
    setError(undefined);
    try {
      const { customer: updated } = await action();
      show('success', message);
      onChanged(updated);
    } catch (caught) {
      const apiError = toApiError(caught);
      setError(Object.values(apiError.fieldErrors)[0] ?? apiError.message);
    } finally {
      setBusy(false);
    }
  };

  const upload = (logo: LogoFile) =>
    run(
      () => customerService.uploadCustomerLogo(customer.id, logo.contentBase64),
      CUSTOMER_MESSAGES.LOGO_UPLOADED
    );

  const removeLogo = () => {
    if (!window.confirm(CUSTOMER_MESSAGES.CONFIRM_REMOVE_LOGO)) return;
    void run(() => customerService.removeCustomerLogo(customer.id), CUSTOMER_MESSAGES.LOGO_REMOVED);
  };

  return (
    <section aria-labelledby="customer-logo-title" className={`${PANEL} space-y-4`}>
      <h2 id="customer-logo-title" className="text-h3">
        Logo
      </h2>
      <LogoPicker
        id="customer-logo"
        src={customerService.logoUrl(customer)}
        error={error}
        disabled={!canEdit || busy}
        onPick={upload}
        onError={setError}
      >
        {canEdit && customer.logoVersion && (
          <Button size="sm" variant="secondary" icon="trash" disabled={busy} onClick={removeLogo}>
            Remove logo
          </Button>
        )}
      </LogoPicker>
    </section>
  );
};

export const CustomerEditView = ({ id }: { id: number }) => {
  const canEdit = useCanEdit();
  const load = useCallback(() => customerService.getCustomer(id), [id]);
  const { data, error, reload } = useApi(load);
  const [latest, setLatest] = useState<Customer>();
  const customer = latest?.id === id ? latest : data?.customer;

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!customer) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.CUSTOMERS}
        className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline"
      >
        <Icon name="arrowLeft" size={16} />
        {CUSTOMERS_NAV.label}
      </Link>
      <h1 className="text-h2">{customer.name}</h1>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <CustomerForm
          key={customer.id}
          customer={customer}
          readOnly={!canEdit}
          onSaved={setLatest}
        />
        <div className="space-y-6">
          <StatusPanel customer={customer} canEdit={canEdit} onChanged={setLatest} />
          <LogoPanel customer={customer} canEdit={canEdit} onChanged={setLatest} />
        </div>
      </div>
    </div>
  );
};
