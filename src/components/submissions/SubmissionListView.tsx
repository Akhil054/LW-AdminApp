'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { MESSAGES } from '@/constants/appConstants';
import { SUBMISSION_NAV } from '@/constants/navigationConstants';
import { useApi } from '@/hooks/useApi';
import { submissionService, toApiError } from '@/services';
import type { SubmissionPath, SubmissionSummary } from '@/types/submission';
import { useAdminZustand, useCanEdit, useTypeSummary } from '@/zustand/useAdminZustand';
import { useToastZustand } from '@/zustand/useToastZustand';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { EmptyState, ErrorState, TableSkeleton } from '@/components/ui/States';
import { ListFilters } from './ListFilters';
import { Pagination } from './Pagination';
import { SubmissionTable } from './SubmissionTable';

export const SubmissionListView = ({ path }: { path: SubmissionPath }) => {
  const type = useTypeSummary(path);
  const label = SUBMISSION_NAV.find((item) => item.path === path)?.label ?? '';
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();

  const canEdit = useCanEdit();
  const refreshSummary = useAdminZustand((state) => state.refreshSummary);
  const show = useToastZustand((state) => state.show);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = useCallback(() => submissionService.listSubmissions(path, query), [path, query]);
  const { data, error, loading, reload } = useApi(load);

  useEffect(() => {
    submissionService
      .markSubmissionsSeen(path)
      .then(refreshSummary)
      .catch(() => undefined);
  }, [path, refreshSummary]);

  const onStatusChange = async (item: SubmissionSummary, status: string) => {
    setSavingId(item.id);
    try {
      await submissionService.changeSubmissionStatus(path, item.id, { status });
      show('success', `${item.referenceNo}: ${MESSAGES.STATUS_SAVED}`);
      reload();
      refreshSummary().catch(() => undefined);
    } catch (caught) {
      show('error', toApiError(caught).message);
    } finally {
      setSavingId(null);
    }
  };

  const setParams = useCallback(
    (changes: Record<string, string>) => {
      const next = new URLSearchParams(query);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!('page' in changes)) next.delete('page');
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, query, router]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-h2">{label}</h1>
        <a
          href={submissionService.getExportSubmissionsCsvUrl(path, query)}
          download
          className={buttonClasses('secondary', 'sm')}
        >
          <Icon name="download" size={18} />
          Export CSV
        </a>
      </div>
      {type && <ListFilters type={type} params={params} onChange={setParams} />}
      <div aria-busy={loading}>
        {error ? (
          <ErrorState message={error.message} onRetry={reload} />
        ) : !data || !type ? (
          <TableSkeleton />
        ) : data.items.length === 0 ? (
          <div className="rounded-card border border-border bg-white">
            <EmptyState />
          </div>
        ) : (
          <div className="space-y-4">
            <SubmissionTable
              path={path}
              caption={label}
              categoryLabel={type.category.label}
              items={data.items}
              actions={{ canEdit, statuses: type.statuses, onStatusChange, savingId }}
            />
            <Pagination
              page={data.page}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={(page) => setParams({ page: String(page) })}
            />
          </div>
        )}
      </div>
    </div>
  );
};
