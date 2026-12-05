import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JobOpeningEditView } from '@/components/jobOpenings/JobOpeningEditView';

interface JobOpeningPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = { title: 'Job opening' };

const JobOpeningPage = async ({ params }: JobOpeningPageProps) => {
  const numericId = Number((await params).id);
  if (!Number.isInteger(numericId) || numericId < 1) notFound();
  return <JobOpeningEditView id={numericId} />;
};

export default JobOpeningPage;
