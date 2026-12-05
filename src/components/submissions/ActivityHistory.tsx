'use client';

import { useState } from 'react';
import { MESSAGES } from '@/constants/appConstants';
import { submissionService, toApiError } from '@/services';
import type { Reply, StatusChange, SubmissionPath } from '@/types/submission';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { StatusChip } from '@/components/ui/StatusChip';
import { formatDateTime } from '@/utils/format';

const EMPTY = <p className="text-small text-text-secondary">Nothing yet.</p>;

interface ReplyHistoryProps {
  path: SubmissionPath;
  submissionId: number;
  replies: Reply[];
  canRetry: boolean;
  onChanged: () => void;
}

export const ReplyHistory = ({
  path,
  submissionId,
  replies,
  canRetry,
  onChanged,
}: ReplyHistoryProps) => {
  const show = useToastZustand((state) => state.show);
  const [retrying, setRetrying] = useState<number | null>(null);

  const retry = async (replyId: number) => {
    setRetrying(replyId);
    try {
      const { reply } = await submissionService.retryReply(path, submissionId, replyId);
      const sent = reply.emailStatus === 'SENT';
      show(sent ? 'success' : 'error', sent ? MESSAGES.REPLY_SENT : MESSAGES.REPLY_FAILED);
      onChanged();
    } catch (error) {
      show('error', toApiError(error).message);
    } finally {
      setRetrying(null);
    }
  };

  if (replies.length === 0) return EMPTY;
  return (
    <ol className="space-y-4">
      {replies.map((reply) => (
        <li key={reply.id} className="rounded-card border border-border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-text">{reply.subject}</p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-small font-semibold ${
                reply.emailStatus === 'SENT'
                  ? 'bg-success-bg text-success'
                  : 'bg-error-bg text-error'
              }`}
            >
              {reply.emailStatus === 'SENT' ? 'Sent' : 'Not sent'}
            </span>
          </div>
          <p className="mt-1 text-small text-text-secondary">
            {reply.sentByName} → {reply.sentTo} · {formatDateTime(reply.createdAt)}
          </p>
          <p className="mt-3 whitespace-pre-wrap text-text">{reply.body}</p>
          {reply.emailStatus === 'FAILED' && (
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {reply.emailError && (
                <p className="text-small text-error">Error: {reply.emailError}</p>
              )}
              {canRetry && (
                <Button
                  variant="secondary"
                  size="sm"
                  icon="retry"
                  isLoading={retrying === reply.id}
                  loadingText="Retrying…"
                  onClick={() => retry(reply.id)}
                >
                  Retry send
                </Button>
              )}
            </div>
          )}
        </li>
      ))}
    </ol>
  );
};

export const StatusHistory = ({ changes }: { changes: StatusChange[] }) =>
  changes.length === 0 ? (
    EMPTY
  ) : (
    <ol className="space-y-3">
      {changes.map((change) => (
        <li key={change.id} className="text-small">
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip status={change.fromStatus} />
            <span aria-hidden="true">→</span>
            <span className="sr-only">to</span>
            <StatusChip status={change.toStatus} />
          </div>
          <p className="mt-1 text-text-secondary">
            {change.changedByName} · {formatDateTime(change.createdAt)}
          </p>
          {change.note && <p className="mt-1 text-text">{change.note}</p>}
        </li>
      ))}
    </ol>
  );
