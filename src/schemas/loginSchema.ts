import './sharedFieldSchemas';
import { z } from 'zod';
import { MESSAGES } from '@/constants/appConstants';

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email(MESSAGES.EMAIL_INVALID)),
  password: z.string().min(1, MESSAGES.PASSWORD_REQUIRED),
});
