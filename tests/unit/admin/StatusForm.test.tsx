import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StatusForm } from '@/components/submissions/StatusForm';
import { MESSAGES } from '@/constants/appConstants';
import { ApiError, submissionService } from '@/services';
import { useToastZustand } from '@/zustand/useToastZustand';

vi.mock('@/services', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services')>()),
  submissionService: { changeSubmissionStatus: vi.fn() },
}));
const changeStatus = vi.mocked(submissionService.changeSubmissionStatus);

const setup = () => {
  const onChanged = vi.fn();
  render(
    <StatusForm
      path="demo-requests"
      id={3}
      current="new"
      statuses={['new', 'contacted', 'closed', 'rejected']}
      onChanged={onChanged}
    />
  );
  return { onChanged, user: userEvent.setup() };
};

beforeEach(() => {
  changeStatus.mockReset();
  useToastZustand.setState({ toasts: [] });
});

describe('StatusForm', () => {
  it('lists the form statuses with their labels ("closed" shows as Done)', () => {
    setup();
    const options = screen.getAllByRole('option').map((option) => option.textContent);
    expect(options).toEqual(['New', 'Contacted', 'Done', 'Rejected']);
    expect(screen.getByRole('button', { name: 'Save status' })).toBeDisabled();
  });

  it('saves the new status with a trimmed note and reports success', async () => {
    changeStatus.mockResolvedValue({ status: 'rejected' });
    const { user, onChanged } = setup();
    await user.selectOptions(screen.getByLabelText('New status'), 'rejected');
    await user.type(screen.getByLabelText('Note (optional)'), '  Not a fit  ');
    await user.click(screen.getByRole('button', { name: 'Save status' }));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(changeStatus).toHaveBeenCalledWith('demo-requests', 3, {
      status: 'rejected',
      note: 'Not a fit',
    });
    expect(useToastZustand.getState().toasts[0]?.message).toBe(MESSAGES.STATUS_SAVED);
  });

  it('sends no note when it is empty', async () => {
    changeStatus.mockResolvedValue({ status: 'contacted' });
    const { user } = setup();
    await user.selectOptions(screen.getByLabelText('New status'), 'contacted');
    await user.click(screen.getByRole('button', { name: 'Save status' }));
    await waitFor(() =>
      expect(changeStatus).toHaveBeenCalledWith('demo-requests', 3, { status: 'contacted' })
    );
  });

  it('blocks a note over 500 characters', async () => {
    const { user } = setup();
    await user.selectOptions(screen.getByLabelText('New status'), 'closed');
    await user.click(screen.getByLabelText('Note (optional)'));
    await user.paste('x'.repeat(501));
    await user.click(screen.getByRole('button', { name: 'Save status' }));
    expect(screen.getByLabelText('Note (optional)')).toHaveAccessibleDescription(
      `501 of 500 characters ${MESSAGES.NOTE_TOO_LONG}`
    );
    expect(changeStatus).not.toHaveBeenCalled();
  });

  it('shows the API error as a toast', async () => {
    changeStatus.mockRejectedValue(new ApiError(409, 'The submission already has this status.'));
    const { user, onChanged } = setup();
    await user.selectOptions(screen.getByLabelText('New status'), 'closed');
    await user.click(screen.getByRole('button', { name: 'Save status' }));
    await waitFor(() =>
      expect(useToastZustand.getState().toasts[0]?.message).toBe(
        'The submission already has this status.'
      )
    );
    expect(onChanged).not.toHaveBeenCalled();
  });
});
