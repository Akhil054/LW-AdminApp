'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { ROUTES } from '@/constants/routeConstants';
import { SUBMISSION_NAV } from '@/constants/navigationConstants';
import { useAdminZustand } from '@/zustand/useAdminZustand';
import { EmptyState, TableSkeleton } from '@/components/ui/States';
import { StatusChip } from '@/components/ui/StatusChip';
import { SubmissionTable } from '@/components/submissions/SubmissionTable';

export const DashboardView = () => {
  const { summary, refreshSummary } = useAdminZustand();

  useEffect(() => {
    refreshSummary().catch(() => undefined);
  }, [refreshSummary]);

  if (!summary) return <TableSkeleton />;

  return (
    <div className="space-y-10">
      <h1 className="text-h2">Dashboard</h1>
      <ul className="grid gap-4 md:grid-cols-3">
        {summary.map((type) => (
          <li key={type.path} className="rounded-card border border-border bg-white p-5 shadow-sm">
            <Link
              href={ROUTES.list(type.path)}
              className="font-heading text-h3 text-text underline-offset-4 hover:underline"
            >
              {SUBMISSION_NAV.find((item) => item.path === type.path)?.label}
            </Link>
            <p className="mt-1 text-small text-text-secondary">{type.total} in total</p>
            <dl className="mt-4 space-y-2">
              {type.statuses.map((status) => (
                <div key={status} className="flex items-center justify-between">
                  <dt>
                    <StatusChip status={status} />
                  </dt>
                  <dd className="font-semibold text-text">{type.counts[status] ?? 0}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
      {summary.map((type) => {
        const label = SUBMISSION_NAV.find((item) => item.path === type.path)?.label ?? type.label;
        return (
          <section key={type.path} aria-labelledby={`latest-${type.path}`} className="space-y-3">
            <h2 id={`latest-${type.path}`} className="text-h3">
              Latest {label.toLowerCase()}
            </h2>
            {type.latest.length > 0 ? (
              <SubmissionTable
                path={type.path}
                caption={`Latest ${label.toLowerCase()}`}
                categoryLabel={type.category.label}
                items={type.latest}
              />
            ) : (
              <div className="rounded-card border border-border bg-white">
                <EmptyState message="Nothing received yet." />
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
