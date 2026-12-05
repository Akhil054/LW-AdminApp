import { z } from 'zod';
import type { FieldErrors } from '@/types/forms';

z.config({ jitless: true });

export const jobText = (min: number, max: number, message: string) =>
  z.string().trim().min(min, message).max(max, message);

export const values = <T extends readonly { value: string }[]>(options: T) =>
  options.map((option) => option.value) as [T[number]['value'], ...T[number]['value'][]];

export const validate = <T>(schema: z.ZodType<T>, values: unknown) => {
  const result = schema.safeParse(values);
  if (result.success) return { data: result.data, errors: {} as FieldErrors };
  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = String(issue.path[0]);
    errors[field] ??= issue.message;
  }
  return { data: undefined, errors };
};
