'use client';

import Link from 'next/link';
import { CUSTOMERS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { Icon } from '@/components/ui/Icon';
import { CustomerForm } from './CustomerForm';

export const NewCustomerView = () => {
  const canEdit = useCanEdit();
  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.CUSTOMERS}
        className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline"
      >
        <Icon name="arrowLeft" size={16} />
        {CUSTOMERS_NAV.label}
      </Link>
      <h1 className="text-h2">New customer</h1>
      {canEdit ? (
        <div className="max-w-3xl">
          <CustomerForm />
        </div>
      ) : (
        <p className="text-text-secondary">
          You have view-only access, so you cannot add customers.
        </p>
      )}
    </div>
  );
};
