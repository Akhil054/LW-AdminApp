export type CustomerStatus = 'draft' | 'published' | 'hidden';

export type CustomerResultIcon =
  | 'eye'
  | 'clock'
  | 'wrench'
  | 'receipt'
  | 'circleCheck'
  | 'smartphone'
  | 'boxes'
  | 'workflow'
  | 'trendingUp'
  | 'gauge'
  | 'calendarCheck'
  | 'fileText'
  | 'bot'
  | 'shieldCheck'
  | 'users'
  | 'zap';

export interface CustomerResult {
  title: string;
  description: string;
  icon: CustomerResultIcon;
}

export interface CustomerInput {
  name: string;
  industry: string;
  productSlug: string;
  outcome: string;
  summary: string;
  challenge: string[];
  delivered: string[];
  results: CustomerResult[];
  displayOrder?: number;
}

export interface Customer extends Omit<CustomerInput, 'displayOrder'> {
  id: number;
  slug: string;
  displayOrder: number;
  status: CustomerStatus;
  logoMimeType: string | null;
  logoSizeBytes: number | null;
  logoVersion: string | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
