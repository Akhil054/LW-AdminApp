'use client';

import Link from 'next/link';
import { useCallback, useEffect } from 'react';
import { ROUTES } from '@/constants/routeConstants';
import { SUBMISSION_NAV } from '@/constants/navigationConstants';
import { useApi } from '@/hooks/useApi';
import { submissionService } from '@/services';
import type { SubmissionPath } from '@/types/submission';
import { useAdminZustand, useCanEdit, useTypeSummary } from '@/zustand/useAdminZustand';
import { Icon } from '@/components/ui/Icon';
import { ErrorState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { ReplyHistory, StatusHistory } from './ActivityHistory';
import { ReplyComposer } from './ReplyComposer';
import { StatusForm } from './StatusForm';
import { SubmissionFields } from './SubmissionFields';

const PANEL = 'rounded-card border border-border bg-white p-5';

export const SubmissionDetailView = ({ path, id }: { path: SubmissionPath; id: number }) => {
  const canEdit = useCanEdit();
  const type = useTypeSummary(path);
  const refreshSummary = useAdminZustand((state) => state.refreshSummary);
  const listLabel = SUBMISSION_NAV.find((item) => item.path === path)?.label ?? '';

  const load = useCallback(() => submissionService.getSubmission(path, id), [path, id]);
  const { data, error, reload } = useApi(load);
  const onChanged = useCallback(() => {
    reload();
    refreshSummary().catch(() => undefined);
  }, [reload, refreshSummary]);

  useEffect(() => {
    if (!data || window.location.hash !== '#reply') return;
    const message = document.getElementById('reply-body');
    message?.scrollIntoView({ block: 'center' });
    message?.focus({ preventScroll: true });
  }, [data]);

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data) return <TableSkeleton />;
  const { submission, replies, statusHistory } = data;
  const email = String(submission.email ?? submission.workEmail ?? '');

  return (
    <div className="space-y-6">
      <Link
        href={ROUTES.list(path)}
        className="inline-flex items-center gap-1 text-small font-semibold text-primary hover:underline"
      >
        <Icon name="arrowLeft" size={16} />
        {listLabel}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-h2">{submission.fullName}</h1>
        <StatusChip status={submission.status} />
      </div>
      <p className="font-mono text-text-secondary">{submission.referenceNo}</p>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <SubmissionFields submission={submission} />
          {canEdit && (
            <div id="reply" className={PANEL}>
              <ReplyComposer
                path={path}
                id={id}
                recipient={email}
                defaultSubject={`Re: ${submission.subject ?? type?.label ?? listLabel} — ${submission.referenceNo}`}
                onSent={onChanged}
              />
            </div>
          )}
          <section aria-labelledby="replies-title" className={PANEL}>
            <h2 id="replies-title" className="mb-4 text-h3">
              Replies
            </h2>
            <ReplyHistory
              path={path}
              submissionId={id}
              replies={replies}
              canRetry={canEdit}
              onChanged={onChanged}
            />
          </section>
        </div>
        <div className="space-y-6">
          {canEdit && type && (
            <div className={PANEL}>
              <StatusForm
                key={submission.status}
                path={path}
                id={id}
                current={submission.status}
                statuses={type.statuses}
                onChanged={onChanged}
              />
            </div>
          )}
          <section aria-labelledby="history-title" className={PANEL}>
            <h2 id="history-title" className="mb-4 text-h3">
              Status history
            </h2>
            <StatusHistory changes={statusHistory} />
          </section>
        </div>
      </div>
    </div>
  );
};
