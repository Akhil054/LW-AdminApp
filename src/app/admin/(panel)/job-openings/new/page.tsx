import type { Metadata } from 'next';
import { NewJobOpeningView } from '@/components/jobOpenings/NewJobOpeningView';

export const metadata: Metadata = { title: 'New job opening' };

const NewJobOpeningPage = () => <NewJobOpeningView />;

export default NewJobOpeningPage;
