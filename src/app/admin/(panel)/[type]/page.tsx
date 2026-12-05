import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { SubmissionListView } from '@/components/submissions/SubmissionListView';
import { SUBMISSION_NAV } from '@/constants/navigationConstants';

export const dynamicParams = false;
export const generateStaticParams = () => SUBMISSION_NAV.map(({ path }) => ({ type: path }));

interface ListPageProps {
  params: Promise<{ type: string }>;
}

const findType = async (params: ListPageProps['params']) => {
  const { type } = await params;
  return SUBMISSION_NAV.find((item) => item.path === type) ?? notFound();
};

export const generateMetadata = async ({ params }: ListPageProps): Promise<Metadata> => ({
  title: (await findType(params)).label,
});

const ListPage = async ({ params }: ListPageProps) => {
  const { path } = await findType(params);
  return (
    <Suspense>
      <SubmissionListView path={path} />
    </Suspense>
  );
};

export default ListPage;
