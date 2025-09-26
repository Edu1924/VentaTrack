import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Poppins, PT_Sans } from 'next/font/google';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { ensureAdminUser } from '@/app/actions/user-actions';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const ptSans = PT_Sans({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-pt-sans',
});

export const metadata: Metadata = {
  title: 'VentaTrack',
  description: 'CRM for payment method distributors',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // This server-side logic will run once on app startup.
  // It ensures the admin user exists before any pages are rendered.
  await ensureAdminUser();

  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${poppins.variable} ${ptSans.variable} font-body bg-background text-foreground antialiased`}>
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
