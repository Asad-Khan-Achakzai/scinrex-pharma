/**
 * Fonts are self-hosted through the framework font loader: three files,
 * Latin subset, no request to a font CDN (plan Section 11.3).
 */
import localFont from 'next/font/local';

/** Body text and tables. One variable file covers weights 400 and 600. */
export const inter = localFont({
  src: '../assets/fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-inter',
  adjustFontFallback: 'Arial',
  preload: true,
});

/** Headings and interface labels. Ties the site to the logo lockup. */
export const poppins = localFont({
  src: [
    { path: '../assets/fonts/poppins-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../assets/fonts/poppins-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
  variable: '--font-poppins',
  adjustFontFallback: 'Arial',
  preload: true,
});
