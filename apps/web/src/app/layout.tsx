import type { Metadata } from 'next';
import * as React from 'react';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/500.css';
import '@fontsource/manrope/600.css';
import '@fontsource/manrope/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import { AppLayoutChrome } from '@/components/nav/app-layout-chrome';
import { SiteHeader } from '@/components/nav/site-header';
import { THEME_INIT_SCRIPT, ThemeProvider } from '@/components/theme/theme-provider';
import './globals.css';

export const metadata: Metadata = {
  title: 'MATRIX CRM',
  description: 'Enterprise AI-Powered CRM Platform',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-surface-canvas font-sans text-content-primary antialiased transition-colors duration-200">
        <ThemeProvider>
          <AppLayoutChrome header={<SiteHeader />}>{children}</AppLayoutChrome>
        </ThemeProvider>
      </body>
    </html>
  );
}
