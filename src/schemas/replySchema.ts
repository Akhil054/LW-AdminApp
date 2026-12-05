import './sharedFieldSchemas';
import { z } from 'zod';
import { LIMITS, MESSAGES } from '@/constants/appConstants';

export const replySchema = z.object({
  subject: z
    .string()
    .trim()
    .min(LIMITS.REPLY_SUBJECT_MIN, MESSAGES.REPLY_SUBJECT_LENGTH)
    .max(LIMITS.REPLY_SUBJECT_MAX, MESSAGES.REPLY_SUBJECT_LENGTH),
  body: z
    .string()
    .trim()
    .min(LIMITS.REPLY_BODY_MIN, MESSAGES.REPLY_BODY_LENGTH)
    .max(LIMITS.REPLY_BODY_MAX, MESSAGES.REPLY_BODY_LENGTH),
});
