import type { Metadata } from 'next';
import { AuthProvider } from '@/src/lib/auth/context';
import { ThemeProvider } from '@/src/components/theme/ThemeProvider';
import '@/src/styles/globals.css';

export const metadata: Metadata = {
  title: 'Valorant Aim Training Tracker',
  description: 'Professional training journal and analytics platform for Valorant players',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
