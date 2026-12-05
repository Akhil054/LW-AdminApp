import { CUSTOMER_LIMITS, CUSTOMER_MESSAGES, LOGO_ACCEPT } from '@/constants/customerConstants';

export interface LogoFile {
  contentBase64: string;
  previewUrl: string;
}

export type LogoFileResult = { ok: true; logo: LogoFile } | { ok: false; message: string };

const ACCEPTED_TYPES = LOGO_ACCEPT.split(',');

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

export const readLogoFile = async (file: File): Promise<LogoFileResult> => {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return { ok: false, message: CUSTOMER_MESSAGES.LOGO_TYPE };
  }
  if (file.size > CUSTOMER_LIMITS.LOGO_MAX_BYTES) {
    return { ok: false, message: CUSTOMER_MESSAGES.LOGO_TOO_LARGE };
  }
  try {
    const previewUrl = await readAsDataUrl(file);
    return {
      ok: true,
      logo: { previewUrl, contentBase64: previewUrl.slice(previewUrl.indexOf(',') + 1) },
    };
  } catch {
    return { ok: false, message: CUSTOMER_MESSAGES.LOGO_UNREADABLE };
  }
};
