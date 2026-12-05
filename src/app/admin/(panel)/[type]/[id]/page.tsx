import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SubmissionDetailView } from '@/components/submissions/SubmissionDetailView';
import { SUBMISSION_NAV } from '@/constants/navigationConstants';

interface DetailPageProps {
  params: Promise<{ type: string; id: string }>;
}

export const metadata: Metadata = { title: 'Submission' };

const DetailPage = async ({ params }: DetailPageProps) => {
  const { type, id } = await params;
  const form = SUBMISSION_NAV.find((item) => item.path === type);
  const numericId = Number(id);
  if (!form || !Number.isInteger(numericId) || numericId < 1) notFound();
  return <SubmissionDetailView path={form.path} id={numericId} />;
};

export default DetailPage;
