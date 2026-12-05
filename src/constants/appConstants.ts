export const LIMITS = {
  PAGE_SIZE: 20,
  NOTE_MAX: 500,
  REPLY_SUBJECT_MIN: 3,
  REPLY_SUBJECT_MAX: 150,
  REPLY_BODY_MIN: 10,
  REPLY_BODY_MAX: 5000,
  SEARCH_DEBOUNCE_MS: 300,
  TOAST_MS: 5000,
} as const;

export const MESSAGES = {
  NETWORK: 'Could not reach the server. Check your connection and try again.',
  UNKNOWN: 'Something went wrong. Please try again.',
  EMAIL_INVALID: 'Enter a valid email address.',
  PASSWORD_REQUIRED: 'Enter your password.',
  NOTE_TOO_LONG: `Note must be ${LIMITS.NOTE_MAX} characters or fewer.`,
  REPLY_SUBJECT_LENGTH: `Subject must be between ${LIMITS.REPLY_SUBJECT_MIN} and ${LIMITS.REPLY_SUBJECT_MAX} characters.`,
  REPLY_BODY_LENGTH: `Message must be between ${LIMITS.REPLY_BODY_MIN} and ${LIMITS.REPLY_BODY_MAX} characters.`,
  STATUS_SAVED: 'Status updated.',
  REPLY_SENT: 'Reply sent.',
  REPLY_FAILED: 'The reply was saved, but the email could not be sent. Use “Retry send”.',
  LOAD_FAILED: 'This could not be loaded.',
  EMPTY_LIST: 'No submissions match these filters.',
} as const;
