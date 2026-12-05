import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { JobOpeningForm } from '@/components/jobOpenings/JobOpeningForm';
import { JOB_MESSAGES } from '@/constants/jobOpeningConstants';
import { ApiError, jobOpeningService } from '@/services';
import type { JobOpening } from '@/types/jobOpening';
import { formatExperience } from '@/utils/format';
import { useToastZustand } from '@/zustand/useToastZustand';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/services', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services')>()),
  jobOpeningService: { createJobOpening: vi.fn(), updateJobOpening: vi.fn() },
}));
const createJobOpening = vi.mocked(jobOpeningService.createJobOpening);
const updateJobOpening = vi.mocked(jobOpeningService.updateJobOpening);

const OPENING: JobOpening = {
  id: 7,
  slug: 'qa-engineer',
  title: 'QA Engineer',
  headline: 'Plan and run testing across our apps.',
  requirements: ['Basic SQL'],
  responsibilities: ['Write test plans'],
  experienceMinYears: 1,
  experienceMaxYears: 3,
  employmentType: 'full_time',
  workMode: 'hybrid',
  location: 'Bengaluru, India',
  applicationDeadline: null,
  status: 'published',
  isExpired: false,
  publishedAt: '2026-12-01T10:00:00.000Z',
  applicationCount: 0,
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

beforeEach(() => {
  push.mockReset();
  createJobOpening.mockReset();
  updateJobOpening.mockReset();
  useToastZustand.setState({ toasts: [] });
});

const fillRequired = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Job title'), 'Backend Intern');
  await user.type(screen.getByLabelText(/^Headline/), 'Help build the APIs behind our products.');
  await user.type(screen.getByLabelText('Location'), 'Bengaluru, India');
  await user.type(screen.getByLabelText('Requirements, point 1'), 'Basic Node.js');
  await user.type(screen.getByLabelText('Responsibilities, point 1'), 'Write endpoints');
};

describe('JobOpeningForm (create)', () => {
  it('shows every problem under its field and focuses the first one', async () => {
    const user = userEvent.setup();
    render(<JobOpeningForm />);
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    expect(screen.getByText(JOB_MESSAGES.TITLE_LENGTH)).toBeInTheDocument();
    expect(screen.getByText(JOB_MESSAGES.HEADLINE_LENGTH)).toBeInTheDocument();
    expect(screen.getByText(JOB_MESSAGES.LOCATION_LENGTH)).toBeInTheDocument();
    expect(screen.getAllByText(JOB_MESSAGES.LIST_COUNT)).toHaveLength(2);
    expect(screen.getByLabelText('Job title')).toHaveFocus();
    expect(createJobOpening).not.toHaveBeenCalled();
  });

  it('publishes with numbers, "or more" experience, no deadline and blank rows dropped', async () => {
    createJobOpening.mockResolvedValue({ opening: { ...OPENING, id: 12 } });
    const user = userEvent.setup();
    render(<JobOpeningForm />);
    await fillRequired(user);
    await user.selectOptions(screen.getByLabelText('Type'), 'internship');
    await user.click(screen.getByRole('button', { name: 'Add point to requirements' }));
    expect(screen.getByLabelText('Requirements, point 2')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/job-openings/12'));
    expect(createJobOpening).toHaveBeenCalledWith({
      title: 'Backend Intern',
      headline: 'Help build the APIs behind our products.',
      requirements: ['Basic Node.js'],
      responsibilities: ['Write endpoints'],
      experienceMinYears: 0,
      experienceMaxYears: null,
      employmentType: 'internship',
      workMode: 'onsite',
      location: 'Bengaluru, India',
      applicationDeadline: null,
      status: 'published',
    });
  });

  it('saves a draft from the second button', async () => {
    createJobOpening.mockResolvedValue({ opening: OPENING });
    const user = userEvent.setup();
    render(<JobOpeningForm />);
    await fillRequired(user);
    await user.click(screen.getByRole('button', { name: 'Save as draft' }));
    await waitFor(() =>
      expect(createJobOpening).toHaveBeenCalledWith(expect.objectContaining({ status: 'draft' }))
    );
    expect(useToastZustand.getState().toasts[0]?.message).toBe(JOB_MESSAGES.CREATED_DRAFT);
  });

  it('shows the API’s field errors (e.g. a past deadline)', async () => {
    createJobOpening.mockRejectedValue(
      new ApiError(400, 'Please correct the highlighted fields.', {
        applicationDeadline: 'To publish, set a deadline of today or later, or leave it empty.',
      })
    );
    const user = userEvent.setup();
    render(<JobOpeningForm />);
    await fillRequired(user);
    await user.click(screen.getByRole('button', { name: 'Publish' }));
    expect(
      await screen.findByText('To publish, set a deadline of today or later, or leave it empty.')
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Apply by (optional)')).toHaveFocus();
  });

  it('rejects a maximum below the minimum', async () => {
    const user = userEvent.setup();
    render(<JobOpeningForm />);
    await fillRequired(user);
    await user.clear(screen.getByLabelText('Minimum experience (years)'));
    await user.type(screen.getByLabelText('Minimum experience (years)'), '3');
    await user.type(screen.getByLabelText('Maximum experience (years, optional)'), '1');
    await user.click(screen.getByRole('button', { name: 'Publish' }));
    expect(screen.getByText(JOB_MESSAGES.EXPERIENCE_MAX)).toBeInTheDocument();
  });
});

describe('JobOpeningForm (edit)', () => {
  it('fills in the opening and saves only its content', async () => {
    updateJobOpening.mockResolvedValue({ opening: OPENING });
    const onSaved = vi.fn();
    const user = userEvent.setup();
    render(<JobOpeningForm opening={OPENING} onSaved={onSaved} />);
    expect(screen.getByLabelText('Job title')).toHaveValue('QA Engineer');
    expect(screen.getByLabelText('Maximum experience (years, optional)')).toHaveValue(3);
    expect(screen.queryByRole('button', { name: 'Publish' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(OPENING));
    expect(updateJobOpening.mock.calls[0]?.[1]).not.toHaveProperty('status');
  });

  it('is read-only for VIEWERs', () => {
    render(<JobOpeningForm opening={OPENING} readOnly />);
    expect(screen.getByLabelText('Job title')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
  });
});

describe('formatExperience', () => {
  it.each([
    [0, 0, 'Freshers'],
    [0, 1, '0–1 years'],
    [1, 1, '1 year'],
    [3, 3, '3 years'],
    [5, null, '5+ years'],
  ])('%i–%s → %s', (min, max, text) => {
    expect(formatExperience(min, max)).toBe(text);
  });
});
