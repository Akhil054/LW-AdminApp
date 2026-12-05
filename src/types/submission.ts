export type SubmissionPath = 'demo-requests' | 'contact-enquiries' | 'job-applications';

export interface SubmissionSummary {
  id: number;
  referenceNo: string;
  fullName: string;
  email: string;
  company: string | null;
  category: string;
  status: string;
  createdAt: string;
}

export interface TypeSummary {
  path: SubmissionPath;
  label: string;
  statuses: string[];
  category: { param: string; label: string; values: string[] };
  total: number;
  unread: number;
  counts: Record<string, number>;
  latest: SubmissionSummary[];
}

export interface ListResult {
  items: SubmissionSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export interface Reply {
  id: number;
  subject: string;
  body: string;
  sentTo: string;
  sentByName: string;
  emailStatus: 'SENT' | 'FAILED';
  emailError: string | null;
  createdAt: string;
}

export interface StatusChange {
  id: number;
  fromStatus: string;
  toStatus: string;
  note: string | null;
  changedByName: string;
  createdAt: string;
}

export interface SubmissionDetail {
  submission: Record<string, unknown> & {
    id: number;
    referenceNo: string;
    fullName: string;
    status: string;
    subject?: string;
  };
  replies: Reply[];
  statusHistory: StatusChange[];
}
