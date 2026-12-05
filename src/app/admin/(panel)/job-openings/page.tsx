import type { Metadata } from 'next';
import { JobOpeningListView } from '@/components/jobOpenings/JobOpeningListView';
import { JOB_OPENINGS_NAV } from '@/constants/navigationConstants';

export const metadata: Metadata = { title: JOB_OPENINGS_NAV.label };

const JobOpeningsPage = () => <JobOpeningListView />;

export default JobOpeningsPage;
