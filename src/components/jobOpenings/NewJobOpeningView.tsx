'use client';

import Link from 'next/link';
import { JOB_OPENINGS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { Icon } from '@/components/ui/Icon';
import { JobOpeningForm } from './JobOpeningForm';

export const NewJobOpeningView = () => {
  const canEdit = useCanEdit();
  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.JOB_OPENINGS}
        className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline"
      >
        <Icon name="arrowLeft" size={16} />
        {JOB_OPENINGS_NAV.label}
      </Link>
      <h1 className="text-h2">New job opening</h1>
      {canEdit ? (
        <div className="max-w-3xl">
          <JobOpeningForm />
        </div>
      ) : (
        <p className="text-text-secondary">
          You have view-only access, so you cannot add openings.
        </p>
      )}
    </div>
  );
};
