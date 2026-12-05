import './sharedFieldSchemas';
import { z } from 'zod';
import { LIMITS, MESSAGES } from '@/constants/appConstants';

export const statusChangeSchema = z.object({
  status: z.string().min(1),
  note: z.string().trim().max(LIMITS.NOTE_MAX, MESSAGES.NOTE_TOO_LONG),
});
