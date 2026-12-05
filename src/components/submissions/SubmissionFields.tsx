import { submissionService } from '@/services';
import type { SubmissionDetail } from '@/types/submission';
import { buttonClasses } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { fieldLabel, formatDate, formatDateTime, humanize } from '@/utils/format';

type Submission = SubmissionDetail['submission'];

const SKIPPED = new Set([
  'id',
  'referenceNo',
  'status',
  'updatedBy',
  'updatedAt',
  'countryCode',
  'phoneNumber',
  'resumeFileName',
  'resumeMimeType',
  'resumeSizeBytes',
  'jobSlug',
  'jobOpeningId',
]);

const LABELS: Record<string, string> = {
  workEmail: 'Business email',
  productSlug: 'Product or service of interest',
  jobTitle: 'Role',
  consentAt: 'Consent given',
  createdAt: 'Received',
};

const formatValue = (key: string, value: unknown): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (key === 'createdAt' || key === 'consentAt') return formatDateTime(String(value));
  if (key === 'preferredDate') return formatDate(String(value));
  if (key === 'productSlug' || key === 'enquiryType' || key === 'jobSlug') {
    return humanize(String(value));
  }
  return String(value);
};

const phoneOf = (submission: Submission) =>
  submission.phoneNumber
    ? `${String(submission.countryCode)} ${String(submission.phoneNumber)}`
    : '—';

export const SubmissionFields = ({ submission }: { submission: Submission }) => {
  const rows: [string, string][] = Object.entries(submission)
    .filter(([key]) => !SKIPPED.has(key))
    .map(([key, value]) => [LABELS[key] ?? fieldLabel(key), formatValue(key, value)]);
  rows.splice(2, 0, ['Contact number', phoneOf(submission)]);

  return (
    <section
      aria-labelledby="fields-title"
      className="rounded-card border border-border bg-white p-5"
    >
      <h2 id="fields-title" className="text-h3">
        Submitted details
      </h2>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-small font-semibold text-text-secondary">{label}</dt>
            <dd className="mt-0.5 break-words whitespace-pre-wrap text-text">{value}</dd>
          </div>
        ))}
      </dl>
      {typeof submission.resumeFileName === 'string' && (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <p className="w-full text-small text-text-secondary">
            Resume: {submission.resumeFileName}
          </p>
          <a
            href={submissionService.getDownloadResumeUrl(submission.id, true)}
            target="_blank"
            rel="noopener"
            className={buttonClasses('primary', 'sm')}
          >
            <Icon name="fileText" size={18} />
            View resume<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            href={submissionService.getDownloadResumeUrl(submission.id)}
            download
            className={buttonClasses('secondary', 'sm')}
          >
            <Icon name="download" size={18} />
            Download
          </a>
        </div>
      )}
    </section>
  );
};
