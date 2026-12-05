import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Toaster } from '@/components/ui/Toaster';
import { FONT_VARIABLES } from '@/styles/fonts';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s | Lead Wisdom Admin' },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0b1120',
  colorScheme: 'light',
};

const RootLayout = ({ children }: { children: ReactNode }) => (
  <html lang="en" className={FONT_VARIABLES}>
    <body>
      {children}
      <Toaster />
    </body>
  </html>
);

export default RootLayout;
