import type { SubmissionPath } from '@/types/submission';

export const SESSION_COOKIE = 'lw_admin_session';

export const ROUTES = {
  LOGIN: '/admin/login',
  DASHBOARD: '/admin',
  list: (path: SubmissionPath) => `/admin/${path}`,
  detail: (path: SubmissionPath, id: number) => `/admin/${path}/${id}`,
  JOB_OPENINGS: '/admin/job-openings',
  NEW_JOB_OPENING: '/admin/job-openings/new',
  jobOpening: (id: number) => `/admin/job-openings/${id}`,
  applicationsFor: (jobSlug: string) =>
    `/admin/job-applications?jobSlug=${encodeURIComponent(jobSlug)}`,
  CUSTOMERS: '/admin/customers',
  NEW_CUSTOMER: '/admin/customers/new',
  customer: (id: number) => `/admin/customers/${id}`,
} as const;
