'use client';

import Link from 'next/link';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_MESSAGES,
  JOB_STATUS_LABELS,
  JOB_STATUS_TONES,
  WORK_MODE_OPTIONS,
} from '@/constants/jobOpeningConstants';
import { JOB_OPENINGS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useApi } from '@/hooks/useApi';
import { jobOpeningService } from '@/services';
import type { JobOpening } from '@/types/jobOpening';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDate, formatDateTime, formatExperience, optionLabel } from '@/utils/format';

const CELL = 'px-4 py-3 text-left align-middle';
const LINK = 'font-semibold text-primary underline-offset-4 hover:underline';
const HEADINGS = [
  'Title',
  'Type',
  'Work mode',
  'Location',
  'Experience',
  'Apply by',
  'Status',
  'Applications',
  'Updated',
];

export const displayStatus = (opening: Pick<JobOpening, 'status' | 'isExpired'>) =>
  opening.isExpired ? 'expired' : opening.status;

const loadOpenings = () => jobOpeningService.listJobOpenings();

export const JobOpeningListView = () => {
  const canEdit = useCanEdit();
  const { data, error, loading, reload } = useApi(loadOpenings);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{JOB_OPENINGS_NAV.label}</h1>
        {canEdit && (
          <Link href={ROUTES.NEW_JOB_OPENING} className={buttonClasses('primary', 'sm')}>
            <Icon name="plus" size={18} />
            New opening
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
            <EmptyState message={JOB_MESSAGES.EMPTY} />
          </div>
        ) : (
          <div
            role="region"
            aria-label={JOB_OPENINGS_NAV.label}
            tabIndex={0}
            className="overflow-x-auto rounded-card border border-border bg-white"
          >
            <table className="w-full min-w-[60rem] text-small">
              <caption className="sr-only">{JOB_OPENINGS_NAV.label}</caption>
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
                {data.items.map((opening) => (
                  <tr key={opening.id} className="hover:bg-surface-subtle">
                    <th scope="row" className={`${CELL} min-w-48`}>
                      <Link href={ROUTES.jobOpening(opening.id)} className={LINK}>
                        {opening.title}
                      </Link>
                    </th>
                    <td className={CELL}>
                      {optionLabel(EMPLOYMENT_TYPE_OPTIONS, opening.employmentType)}
                    </td>
                    <td className={CELL}>{optionLabel(WORK_MODE_OPTIONS, opening.workMode)}</td>
                    <td className={CELL}>{opening.location}</td>
                    <td className={`${CELL} whitespace-nowrap`}>
                      {formatExperience(opening.experienceMinYears, opening.experienceMaxYears)}
                    </td>
                    <td className={`${CELL} whitespace-nowrap`}>
                      {opening.applicationDeadline ? formatDate(opening.applicationDeadline) : '—'}
                    </td>
                    <td className={CELL}>
                      <StatusChip
                        status={displayStatus(opening)}
                        labels={JOB_STATUS_LABELS}
                        tones={JOB_STATUS_TONES}
                      />
                    </td>
                    <td className={CELL}>
                      {opening.applicationCount > 0 ? (
                        <Link
                          href={ROUTES.applicationsFor(opening.slug)}
                          aria-label={`${opening.applicationCount} ${opening.applicationCount === 1 ? 'application' : 'applications'} for ${opening.title}`}
                          className={LINK}
                        >
                          {opening.applicationCount}
                        </Link>
                      ) : (
                        '0'
                      )}
                    </td>
                    <td className={`${CELL} whitespace-nowrap text-text-secondary`}>
                      {formatDateTime(opening.updatedAt)}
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
