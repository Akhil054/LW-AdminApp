'use client';

import { useState, type FormEvent } from 'react';
import { LIMITS, MESSAGES } from '@/constants/appConstants';
import { replySchema } from '@/schemas/replySchema';
import { validate } from '@/schemas/sharedFieldSchemas';
import { submissionService, toApiError } from '@/services';
import type { FieldErrors } from '@/types/forms';
import type { SubmissionPath } from '@/types/submission';
import { useToastZustand } from '@/zustand/useToastZustand';
import { Button } from '@/components/ui/Button';
import { describedBy, Field, inputClass } from '@/components/ui/Field';

interface ReplyComposerProps {
  path: SubmissionPath;
  id: number;
  defaultSubject: string;
  recipient: string;
  onSent: () => void;
}

export const ReplyComposer = ({
  path,
  id,
  defaultSubject,
  recipient,
  onSent,
}: ReplyComposerProps) => {
  const show = useToastZustand((state) => state.show);
  const [values, setValues] = useState({ subject: defaultSubject, body: '' });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { data, errors: invalid } = validate(replySchema, values);
    setErrors(invalid);
    if (!data) {
      document.getElementById(`reply-${Object.keys(invalid)[0]}`)?.focus();
      return;
    }
    setSending(true);
    try {
      const { reply } = await submissionService.sendReply(path, id, data);
      const sent = reply.emailStatus === 'SENT';
      show(sent ? 'success' : 'error', sent ? MESSAGES.REPLY_SENT : MESSAGES.REPLY_FAILED);
      if (sent) setValues((current) => ({ ...current, body: '' }));
      onSent();
    } catch (error) {
      const apiError = toApiError(error);
      setErrors(apiError.fieldErrors);
      show('error', apiError.message);
    } finally {
      setSending(false);
    }
  };

  const bind = (name: 'subject' | 'body') => ({
    id: `reply-${name}`,
    value: values[name],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    'aria-invalid': Boolean(errors[name]),
    className: inputClass(Boolean(errors[name])),
  });

  return (
    <form onSubmit={onSubmit} noValidate aria-labelledby="reply-title" className="space-y-4">
      <h2 id="reply-title" className="text-h3">
        Reply by email
      </h2>
      <p className="text-small text-text-secondary">To: {recipient}</p>
      <Field id="reply-subject" label="Subject" error={errors.subject}>
        <input
          {...bind('subject')}
          aria-describedby={describedBy('reply-subject', undefined, errors.subject)}
        />
      </Field>
      <Field
        id="reply-body"
        label="Message"
        hint={`${values.body.length} of ${LIMITS.REPLY_BODY_MAX} characters`}
        error={errors.body}
      >
        <textarea
          {...bind('body')}
          rows={8}
          aria-describedby={describedBy('reply-body', true, errors.body)}
        />
      </Field>
      <Button type="submit" icon="send" isLoading={sending} loadingText="Sending…">
        Send reply
      </Button>
    </form>
  );
};
