import Link from 'next/link';
import { ROUTES } from '@/constants/routeConstants';
import { STATUS_TONES } from '@/constants/submissionConstants';
import { submissionService } from '@/services';
import type { SubmissionPath, SubmissionSummary } from '@/types/submission';
import { Icon } from '@/components/ui/Icon';
import { StatusChip } from '@/components/ui/StatusChip';
import { cn } from '@/utils/cn';
import { formatDateTime, humanize, statusLabel, statusOptions } from '@/utils/format';

export interface RowActions {
  canEdit: boolean;
  statuses: string[];
  onStatusChange: (item: SubmissionSummary, status: string) => void;
  savingId: number | null;
}

interface SubmissionTableProps {
  path: SubmissionPath;
  caption: string;
  categoryLabel: string;
  items: SubmissionSummary[];
  actions?: RowActions;
}

const CELL = 'px-4 py-3 text-left align-middle';
const ACTION_LINK = 'font-semibold text-primary underline-offset-4 hover:underline';

const EmailText = ({ email }: { email: string }) => {
  const at = email.indexOf('@');
  return at < 0 ? (
    <>{email}</>
  ) : (
    <>
      {email.slice(0, at + 1)}
      <wbr />
      {email.slice(at + 1)}
    </>
  );
};

const StatusCell = ({ item, actions }: { item: SubmissionSummary; actions?: RowActions }) =>
  actions?.canEdit ? (
    <span className="relative inline-flex">
      <select
        value={item.status}
        disabled={actions.savingId === item.id}
        aria-label={`Status of ${item.referenceNo}`}
        onChange={(event) => actions.onStatusChange(item, event.target.value)}
        className={cn(
          'min-h-8 cursor-pointer appearance-none rounded-full border border-transparent py-1 pr-8 pl-3 text-small font-semibold transition-colors hover:border-current disabled:cursor-wait disabled:opacity-60',
          STATUS_TONES[item.status]
        )}
      >
        {statusOptions(actions.statuses, item.status).map((status) => (
          <option key={status} value={status} className="bg-white text-text">
            {statusLabel(status)}
          </option>
        ))}
      </select>
      <Icon
        name="chevronDown"
        size={16}
        className={cn(
          'pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2',
          STATUS_TONES[item.status]
        )}
      />
    </span>
  ) : (
    <StatusChip status={item.status} />
  );

const ActionLinks = ({
  path,
  item,
  canEdit,
}: {
  path: SubmissionPath;
  item: SubmissionSummary;
  canEdit: boolean;
}) => (
  <div className="flex gap-4">
    <Link href={ROUTES.detail(path, item.id)} className={ACTION_LINK}>
      Open<span className="sr-only"> {item.referenceNo}</span>
    </Link>
    {canEdit && (
      <Link href={`${ROUTES.detail(path, item.id)}#reply`} className={ACTION_LINK}>
        Reply<span className="sr-only"> to {item.fullName}</span>
      </Link>
    )}
    {path === 'job-applications' && (
      <a
        href={submissionService.getDownloadResumeUrl(item.id, true)}
        target="_blank"
        rel="noopener"
        className={ACTION_LINK}
      >
        Resume<span className="sr-only"> of {item.fullName} (opens in a new tab)</span>
      </a>
    )}
  </div>
);

export const SubmissionTable = ({
  path,
  caption,
  categoryLabel,
  items,
  actions,
}: SubmissionTableProps) => {
  const hasCompany = path !== 'job-applications';
  const headings = [
    'Reference',
    'Name',
    'Email',
    ...(hasCompany ? ['Company'] : []),
    categoryLabel,
    'Status',
    'Received',
  ];
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className="overflow-x-auto rounded-card border border-border bg-white"
    >
      <table className="w-full min-w-[48rem] text-small">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-surface-subtle text-text-secondary">
          <tr>
            {[...headings, ...(actions ? ['Actions'] : [])].map((heading) => (
              <th key={heading} scope="col" className={`${CELL} font-semibold`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {items.map((item) => (
            <tr key={item.id} className="hover:bg-surface-subtle">
              <th scope="row" className={`${CELL} whitespace-nowrap`}>
                <Link href={ROUTES.detail(path, item.id)} className={`font-mono ${ACTION_LINK}`}>
                  {item.referenceNo}
                </Link>
              </th>
              <td className={`${CELL} min-w-36`}>{item.fullName}</td>
              <td className={CELL}>
                <EmailText email={item.email} />
              </td>
              {hasCompany && <td className={CELL}>{item.company ?? '—'}</td>}
              <td className={CELL}>{humanize(item.category)}</td>
              <td className={`${CELL} whitespace-nowrap`}>
                <StatusCell item={item} actions={actions} />
              </td>
              <td className={`${CELL} whitespace-nowrap text-text-secondary`}>
                {formatDateTime(item.createdAt)}
              </td>
              {actions && (
                <td className={`${CELL} whitespace-nowrap`}>
                  <ActionLinks path={path} item={item} canEdit={actions.canEdit} />
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
