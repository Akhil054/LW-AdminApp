import { z } from 'zod';
import {
  EMPLOYMENT_TYPE_OPTIONS,
  JOB_LIMITS,
  JOB_MESSAGES,
  WORK_MODE_OPTIONS,
} from '@/constants/jobOpeningConstants';
import { jobText, values } from './sharedFieldSchemas';

const bulletList = z
  .array(z.string())
  .transform((items) => items.map((item) => item.trim()).filter(Boolean))
  .pipe(
    z
      .array(z.string().max(JOB_LIMITS.LIST_ITEM_MAX, JOB_MESSAGES.LIST_ITEM_LENGTH))
      .min(JOB_LIMITS.LIST_ITEMS_MIN, JOB_MESSAGES.LIST_COUNT)
      .max(JOB_LIMITS.LIST_ITEMS_MAX, JOB_MESSAGES.LIST_COUNT)
  );

const years = (message: string) =>
  z.number(message).int(message).min(0, message).max(JOB_LIMITS.EXPERIENCE_YEARS_MAX, message);

export const jobOpeningSchema = z
  .object({
    title: jobText(JOB_LIMITS.TITLE_MIN, JOB_LIMITS.TITLE_MAX, JOB_MESSAGES.TITLE_LENGTH),
    headline: jobText(
      JOB_LIMITS.HEADLINE_MIN,
      JOB_LIMITS.HEADLINE_MAX,
      JOB_MESSAGES.HEADLINE_LENGTH
    ),
    requirements: bulletList,
    responsibilities: bulletList,
    experienceMinYears: years(JOB_MESSAGES.EXPERIENCE_MIN),
    experienceMaxYears: years(JOB_MESSAGES.EXPERIENCE_MAX).nullable(),
    employmentType: z.enum(values(EMPLOYMENT_TYPE_OPTIONS), JOB_MESSAGES.EMPLOYMENT_TYPE),
    workMode: z.enum(values(WORK_MODE_OPTIONS), JOB_MESSAGES.WORK_MODE),
    location: jobText(
      JOB_LIMITS.LOCATION_MIN,
      JOB_LIMITS.LOCATION_MAX,
      JOB_MESSAGES.LOCATION_LENGTH
    ),
    applicationDeadline: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, JOB_MESSAGES.DEADLINE_INVALID)
      .nullable(),
  })
  .refine(
    (opening) =>
      opening.experienceMaxYears === null ||
      opening.experienceMaxYears >= opening.experienceMinYears,
    { message: JOB_MESSAGES.EXPERIENCE_MAX, path: ['experienceMaxYears'] }
  );
