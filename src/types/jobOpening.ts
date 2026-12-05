export type JobOpeningStatus = 'draft' | 'published' | 'closed';

export type EmploymentType = 'full_time' | 'internship';

export type WorkMode = 'onsite' | 'hybrid' | 'remote';

export interface JobOpeningInput {
  title: string;
  headline: string;
  requirements: string[];
  responsibilities: string[];
  experienceMinYears: number;
  experienceMaxYears: number | null;
  employmentType: EmploymentType;
  workMode: WorkMode;
  location: string;
  applicationDeadline: string | null;
}

export interface JobOpening extends JobOpeningInput {
  id: number;
  slug: string;
  status: JobOpeningStatus;
  isExpired: boolean;
  publishedAt: string | null;
  applicationCount: number;
  createdAt: string;
  updatedAt: string;
}
