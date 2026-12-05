import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReplyComposer } from '@/components/submissions/ReplyComposer';
import { MESSAGES } from '@/constants/appConstants';
import { ApiError, submissionService } from '@/services';
import type { Reply } from '@/types/submission';
import { useToastZustand } from '@/zustand/useToastZustand';

vi.mock('@/services', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services')>()),
  submissionService: { sendReply: vi.fn() },
}));
const sendReply = vi.mocked(submissionService.sendReply);

const reply = (emailStatus: Reply['emailStatus']): { reply: Reply } => ({
  reply: {
    id: 1,
    subject: 'Re: Hello — LW-CE-0001',
    body: 'Thanks for writing.',
    sentTo: 'amelie@example.fr',
    sentByName: 'Admin',
    emailStatus,
    emailError: emailStatus === 'FAILED' ? '550' : null,
    createdAt: new Date().toISOString(),
  },
});

const setup = () => {
  const onSent = vi.fn();
  render(
    <ReplyComposer
      path="contact-enquiries"
      id={7}
      recipient="amelie@example.fr"
      defaultSubject="Re: Hello — LW-CE-0001"
      onSent={onSent}
    />
  );
  return { onSent, user: userEvent.setup() };
};

const toasts = () => useToastZustand.getState().toasts.map((toast) => toast.message);

beforeEach(() => {
  sendReply.mockReset();
  useToastZustand.setState({ toasts: [] });
});

describe('ReplyComposer', () => {
  it('prefills the subject and counts message characters', async () => {
    const { user } = setup();
    expect(screen.getByLabelText('Subject')).toHaveValue('Re: Hello — LW-CE-0001');
    await user.type(screen.getByLabelText('Message'), 'Hello');
    expect(screen.getByText('5 of 5000 characters')).toBeInTheDocument();
  });

  it('shows inline errors, linked to the field, and focuses the first one', async () => {
    const { user } = setup();
    await user.clear(screen.getByLabelText('Subject'));
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    const subject = screen.getByLabelText('Subject');
    expect(subject).toHaveAttribute('aria-invalid', 'true');
    expect(subject).toHaveAccessibleDescription(MESSAGES.REPLY_SUBJECT_LENGTH);
    expect(subject).toHaveFocus();
    expect(screen.getByText(MESSAGES.REPLY_BODY_LENGTH)).toBeInTheDocument();
    expect(sendReply).not.toHaveBeenCalled();
  });

  it('sends, shows a loading state, toasts success and clears the message', async () => {
    let finish: (value: { reply: Reply }) => void = () => undefined;
    sendReply.mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { user, onSent } = setup();
    await user.type(screen.getByLabelText('Message'), 'Thanks for writing to us.');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    expect(sendReply).toHaveBeenCalledWith('contact-enquiries', 7, {
      subject: 'Re: Hello — LW-CE-0001',
      body: 'Thanks for writing to us.',
    });
    finish(reply('SENT'));
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(toasts()).toEqual([MESSAGES.REPLY_SENT]);
    expect(screen.getByLabelText('Message')).toHaveValue('');
  });

  it('warns when the email failed but keeps the text for a retry', async () => {
    sendReply.mockResolvedValue(reply('FAILED'));
    const { user, onSent } = setup();
    await user.type(screen.getByLabelText('Message'), 'Thanks for writing to us.');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(toasts()).toEqual([MESSAGES.REPLY_FAILED]);
    expect(screen.getByLabelText('Message')).toHaveValue('Thanks for writing to us.');
  });

  it('maps API field errors back to the fields', async () => {
    sendReply.mockRejectedValue(
      new ApiError(400, 'Please correct the highlighted fields.', { body: 'Too short (server).' })
    );
    const { user } = setup();
    await user.type(screen.getByLabelText('Message'), 'Thanks for writing to us.');
    await user.click(screen.getByRole('button', { name: 'Send reply' }));
    expect(await screen.findByText('Too short (server).')).toBeInTheDocument();
    expect(screen.getByLabelText('Message')).toHaveAttribute('aria-invalid', 'true');
  });
});
