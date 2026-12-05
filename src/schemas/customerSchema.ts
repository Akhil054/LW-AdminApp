import { z } from 'zod';
import {
  CUSTOMER_LIMITS,
  CUSTOMER_MESSAGES,
  PRODUCT_OPTIONS,
  RESULT_ICON_OPTIONS,
} from '@/constants/customerConstants';
import { jobText, values } from './sharedFieldSchemas';

const textList = (min: number, max: number, itemMax: number, count: string, itemLength: string) =>
  z
    .array(z.string())
    .transform((items) => items.map((item) => item.trim()).filter(Boolean))
    .pipe(z.array(z.string().max(itemMax, itemLength)).min(min, count).max(max, count));

export const customerSchema = z.object({
  name: jobText(CUSTOMER_LIMITS.NAME_MIN, CUSTOMER_LIMITS.NAME_MAX, CUSTOMER_MESSAGES.NAME_LENGTH),
  industry: jobText(
    CUSTOMER_LIMITS.INDUSTRY_MIN,
    CUSTOMER_LIMITS.INDUSTRY_MAX,
    CUSTOMER_MESSAGES.INDUSTRY_LENGTH
  ),
  productSlug: z.enum(values(PRODUCT_OPTIONS), CUSTOMER_MESSAGES.PRODUCT_INVALID),
  outcome: jobText(
    CUSTOMER_LIMITS.OUTCOME_MIN,
    CUSTOMER_LIMITS.OUTCOME_MAX,
    CUSTOMER_MESSAGES.OUTCOME_LENGTH
  ),
  summary: jobText(
    CUSTOMER_LIMITS.SUMMARY_MIN,
    CUSTOMER_LIMITS.SUMMARY_MAX,
    CUSTOMER_MESSAGES.SUMMARY_LENGTH
  ),
  challenge: textList(
    CUSTOMER_LIMITS.CHALLENGE_ITEMS_MIN,
    CUSTOMER_LIMITS.CHALLENGE_ITEMS_MAX,
    CUSTOMER_LIMITS.CHALLENGE_ITEM_MAX,
    CUSTOMER_MESSAGES.CHALLENGE_COUNT,
    CUSTOMER_MESSAGES.CHALLENGE_ITEM_LENGTH
  ),
  delivered: textList(
    CUSTOMER_LIMITS.DELIVERED_ITEMS_MIN,
    CUSTOMER_LIMITS.DELIVERED_ITEMS_MAX,
    CUSTOMER_LIMITS.DELIVERED_ITEM_MAX,
    CUSTOMER_MESSAGES.DELIVERED_COUNT,
    CUSTOMER_MESSAGES.DELIVERED_ITEM_LENGTH
  ),
  results: z
    .array(
      z.object({
        title: jobText(1, CUSTOMER_LIMITS.RESULT_TITLE_MAX, CUSTOMER_MESSAGES.RESULT_TITLE_LENGTH),
        description: jobText(
          1,
          CUSTOMER_LIMITS.RESULT_DESCRIPTION_MAX,
          CUSTOMER_MESSAGES.RESULT_DESCRIPTION_LENGTH
        ),
        icon: z.enum(values(RESULT_ICON_OPTIONS), CUSTOMER_MESSAGES.RESULT_ICON_INVALID),
      })
    )
    .min(CUSTOMER_LIMITS.RESULTS_MIN, CUSTOMER_MESSAGES.RESULTS_COUNT)
    .max(CUSTOMER_LIMITS.RESULTS_MAX, CUSTOMER_MESSAGES.RESULTS_COUNT),
  displayOrder: z
    .number(CUSTOMER_MESSAGES.DISPLAY_ORDER_INVALID)
    .int(CUSTOMER_MESSAGES.DISPLAY_ORDER_INVALID)
    .min(0, CUSTOMER_MESSAGES.DISPLAY_ORDER_INVALID)
    .max(CUSTOMER_LIMITS.DISPLAY_ORDER_MAX, CUSTOMER_MESSAGES.DISPLAY_ORDER_INVALID)
    .optional(),
});
