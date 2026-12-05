import { Inter, Manrope } from 'next/font/google';

export const manrope = Manrope({
  subsets: ['latin'],
  weight: ['700', '800'],
  display: 'swap',
  variable: '--font-manrope',
});

export const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--font-inter',
});

export const FONT_VARIABLES = [manrope.variable, inter.variable].join(' ');
