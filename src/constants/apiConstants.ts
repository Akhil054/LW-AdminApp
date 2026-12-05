import type { SubmissionPath } from '@/types/submission';

export const API_BASE = '/api/v1/admin';

export const API_CONFIG = {
  TIMEOUT_MS: 15000,
} as const;

export const HTTP_STATUS = {
  UNAUTHORIZED: 401,
} as const;

export const ADMIN_ENDPOINTS = {
  LOGIN_ADMIN: '/auth/login_admin',
  LOGOUT_ADMIN: '/auth/logout_admin',
  GET_CURRENT_ADMIN: '/auth/get_current_admin',
  GET_DASHBOARD_SUMMARY: '/dashboard/get_dashboard_summary',
  DOWNLOAD_RESUME: (id: number, view = false) =>
    `/job-applications/download_resume/${id}${view ? '?view=1' : ''}`,
} as const;

export const JOB_OPENING_ENDPOINTS = {
  LIST_JOB_OPENINGS: '/job-openings/list_job_openings',
  GET_JOB_OPENING: (id: number) => `/job-openings/get_job_opening/${id}`,
  CREATE_JOB_OPENING: '/job-openings/create_job_opening',
  UPDATE_JOB_OPENING: (id: number) => `/job-openings/update_job_opening/${id}`,
  CHANGE_JOB_OPENING_STATUS: (id: number) => `/job-openings/change_job_opening_status/${id}`,
  DELETE_JOB_OPENING: (id: number) => `/job-openings/delete_job_opening/${id}`,
} as const;

export const CUSTOMER_ENDPOINTS = {
  LIST_CUSTOMERS: '/customers/list_customers',
  GET_CUSTOMER: (id: number) => `/customers/get_customer/${id}`,
  CREATE_CUSTOMER: '/customers/create_customer',
  UPDATE_CUSTOMER: (id: number) => `/customers/update_customer/${id}`,
  CHANGE_CUSTOMER_STATUS: (id: number) => `/customers/change_customer_status/${id}`,
  UPLOAD_CUSTOMER_LOGO: (id: number) => `/customers/upload_customer_logo/${id}`,
  REMOVE_CUSTOMER_LOGO: (id: number) => `/customers/remove_customer_logo/${id}`,
  GET_CUSTOMER_LOGO: (id: number, version: string) =>
    `/customers/get_customer_logo/${id}?v=${encodeURIComponent(version)}`,
  DELETE_CUSTOMER: (id: number) => `/customers/delete_customer/${id}`,
} as const;

const submissionEndpoints = (path: SubmissionPath, one: string, many: string) =>
  ({
    LIST: `/${path}/list_${many}`,
    EXPORT_CSV: `/${path}/export_${many}_csv`,
    GET: (id: number) => `/${path}/get_${one}/${id}`,
    MARK_SEEN: `/${path}/mark_${many}_seen`,
    CHANGE_STATUS: (id: number) => `/${path}/change_${one}_status/${id}`,
    SEND_REPLY: (id: number) => `/${path}/send_${one}_reply/${id}`,
    RETRY_REPLY: (id: number, replyId: number) => `/${path}/retry_${one}_reply/${id}/${replyId}`,
  }) as const;

export type SubmissionEndpoints = ReturnType<typeof submissionEndpoints>;

export const SUBMISSION_ENDPOINTS: Record<SubmissionPath, SubmissionEndpoints> = {
  'demo-requests': submissionEndpoints('demo-requests', 'demo_request', 'demo_requests'),
  'contact-enquiries': submissionEndpoints(
    'contact-enquiries',
    'contact_enquiry',
    'contact_enquiries'
  ),
  'job-applications': submissionEndpoints(
    'job-applications',
    'job_application',
    'job_applications'
  ),
};
