'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { JOB_MESSAGES, JOB_STATUS_LABELS, JOB_STATUS_TONES } from '@/constants/jobOpeningConstants';
import { JOB_OPENINGS_NAV } from '@/constants/navigationConstants';
import { ROUTES } from '@/constants/routeConstants';
import { useApi } from '@/hooks/useApi';
import { jobOpeningService, toApiError } from '@/services';
import type { JobOpening, JobOpeningStatus } from '@/types/jobOpening';
import { useCanEdit } from '@/zustand/useAdminZustand';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { ErrorState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTime } from '@/utils/format';
import { JobOpeningForm } from './JobOpeningForm';
import { displayStatus } from './JobOpeningListView';

const PANEL = 'rounded-card border border-border bg-white p-5';

const STATUS_ACTIONS: Record<JobOpeningStatus, [JobOpeningStatus, string, string][]> = {
  draft: [['published', 'Publish', JOB_MESSAGES.PUBLISHED]],
  published: [['closed', 'Close opening', JOB_MESSAGES.CLOSED]],
  closed: [
    ['published', 'Reopen', JOB_MESSAGES.PUBLISHED],
    ['draft', 'Move to draft', JOB_MESSAGES.MOVED_TO_DRAFT],
  ],
};

const STATUS_HELP: Record<string, string> = {
  draft: 'Not on the website.',
  published: 'On the website’s Careers page. Candidates can apply.',
  closed: 'Not on the website. Existing applications are kept.',
  expired:
    'The deadline has passed, so the website no longer shows it. Change the deadline to show it again, or close it.',
};

const StatusPanel = ({
  opening,
  canEdit,
  onChanged,
}: {
  opening: JobOpening;
  canEdit: boolean;
  onChanged: (opening: JobOpening) => void;
}) => {
  const router = useRouter();
  const show = useToastZustand((state) => state.show);
  const [busy, setBusy] = useState<string | null>(null);
  const status = displayStatus(opening);

  const changeStatus = async (target: JobOpeningStatus, message: string) => {
    setBusy(target);
    try {
      const { opening: updated } = await jobOpeningService.changeJobOpeningStatus(
        opening.id,
        target
      );
      show('success', message);
      onChanged(updated);
    } catch (caught) {
      const apiError = toApiError(caught);
      show('error', Object.values(apiError.fieldErrors)[0] ?? apiError.message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async () => {
    if (!window.confirm(JOB_MESSAGES.CONFIRM_DELETE)) return;
    setBusy('delete');
    try {
      await jobOpeningService.deleteJobOpening(opening.id);
      show('success', JOB_MESSAGES.DELETED);
      router.push(ROUTES.JOB_OPENINGS);
    } catch (caught) {
      show('error', toApiError(caught).message);
      setBusy(null);
    }
  };

  return (
    <section aria-labelledby="opening-status-title" className={`${PANEL} space-y-4`}>
      <h2 id="opening-status-title" className="text-h3">
        Status
      </h2>
      <div className="space-y-1">
        <StatusChip status={status} labels={JOB_STATUS_LABELS} tones={JOB_STATUS_TONES} />
        <p className="text-small text-text-secondary">{STATUS_HELP[status]}</p>
      </div>
      {canEdit && (
        <div className="flex flex-wrap gap-3">
          {STATUS_ACTIONS[opening.status].map(([target, label, message], index) => (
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
          {opening.applicationCount === 0 && opening.status !== 'published' && (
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
          <dt className="font-semibold text-text-secondary">Applications</dt>
          <dd>
            {opening.applicationCount > 0 ? (
              <Link
                href={ROUTES.applicationsFor(opening.slug)}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                View {opening.applicationCount}{' '}
                {opening.applicationCount === 1 ? 'application' : 'applications'}
              </Link>
            ) : (
              'None yet'
            )}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-text-secondary">Website id</dt>
          <dd className="font-mono">{opening.slug}</dd>
        </div>
        {opening.publishedAt && (
          <div>
            <dt className="font-semibold text-text-secondary">First published</dt>
            <dd>{formatDateTime(opening.publishedAt)}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-text-secondary">Last changed</dt>
          <dd>{formatDateTime(opening.updatedAt)}</dd>
        </div>
      </dl>
    </section>
  );
};

export const JobOpeningEditView = ({ id }: { id: number }) => {
  const canEdit = useCanEdit();
  const load = useCallback(() => jobOpeningService.getJobOpening(id), [id]);
  const { data, error, reload } = useApi(load);
  const [latest, setLatest] = useState<JobOpening>();
  const opening = latest?.id === id ? latest : data?.opening;

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!opening) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.JOB_OPENINGS}
        className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline"
      >
        <Icon name="arrowLeft" size={16} />
        {JOB_OPENINGS_NAV.label}
      </Link>
      <h1 className="text-h2">{opening.title}</h1>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <JobOpeningForm
          key={opening.id}
          opening={opening}
          readOnly={!canEdit}
          onSaved={setLatest}
        />
        <div>
          <StatusPanel opening={opening} canEdit={canEdit} onChanged={setLatest} />
        </div>
      </div>
    </div>
  );
};
