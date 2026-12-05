'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  CUSTOMER_MESSAGES,
  CUSTOMER_STATUS_LABELS,
  CUSTOMER_STATUS_TONES,
  PRODUCT_OPTIONS,
} from '@/constants/customerConstants';
import { CUSTOMERS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useApi } from '@/hooks/useApi';
import { customerService } from '@/services';
import type { Customer } from '@/types/customer';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTime, optionLabel } from '@/utils/format';

const CELL = 'px-4 py-3 text-left align-middle';
const LINK = 'font-semibold text-primary underline-offset-4 hover:underline';
const HEADINGS = ['Logo', 'Name', 'Category', 'Product', 'Order', 'Status', 'Updated'];

export const LogoThumb = ({ customer }: { customer: Customer }) => {
  const src = customerService.logoUrl(customer);
  return (
    <span className="flex h-10 w-20 items-center justify-center rounded-input border border-border bg-white p-1">
      {src ? (
        <Image
          src={src}
          alt={`${customer.name} logo`}
          width={72}
          height={32}
          unoptimized
          className="h-full w-full object-contain"
        />
      ) : (
        <Icon name="building" size={18} className="text-text-secondary" />
      )}
    </span>
  );
};

const loadCustomers = () => customerService.listCustomers();

export const CustomerListView = () => {
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useApi(loadCustomers);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-h2">{CUSTOMERS_NAV.label}</h1>
          <p className="mt-1 text-small text-text-secondary">
            The website’s customer portfolio and case studies, in the order shown there.
          </p>
        </div>
        {canEdit && (
          <Link href={ROUTES.NEW_CUSTOMER} className={buttonClasses('primary', 'sm')}>
            <Icon name="plus" size={18} />
            New customer
          </Link>
        )}
      </div>
      <div aria-busy={loading}>
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <div className="rounded-card border border-border bg-white">
            <EmptyState message={CUSTOMER_MESSAGES.EMPTY} />
          </div>
        ) : (
          <div
            role="region"
            aria-label={CUSTOMERS_NAV.label}
            tabIndex={0}
            className="overflow-x-auto rounded-card border border-border bg-white"
          >
            <table className="w-full min-w-[52rem] text-small">
              <caption className="sr-only">{CUSTOMERS_NAV.label}</caption>
              <thead className="bg-surface-subtle text-text-secondary">
                <tr>
                  {HEADINGS.map((heading) => (
                    <th key={heading} scope="col" className={`${CELL} font-semibold`}>
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.items.map((customer) => (
                  <tr key={customer.id} className="hover:bg-surface-subtle">
                    <td className={CELL}>
                      <LogoThumb customer={customer} />
                    </td>
                    <th scope="row" className={`${CELL} min-w-40`}>
                      <Link href={ROUTES.customer(customer.id)} className={LINK}>
                        {customer.name}
                      </Link>
                    </th>
                    <td className={CELL}>{customer.industry}</td>
                    <td className={CELL}>{optionLabel(PRODUCT_OPTIONS, customer.productSlug)}</td>
                    <td className={CELL}>{customer.displayOrder}</td>
                    <td className={CELL}>
                      <StatusChip
                        status={customer.status}
                        labels={CUSTOMER_STATUS_LABELS}
                        tones={CUSTOMER_STATUS_TONES}
                      />
                    </td>
                    <td className={`${CELL} whitespace-nowrap text-text-secondary`}>
                      {formatDateTime(customer.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
