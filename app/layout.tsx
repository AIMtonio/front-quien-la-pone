import type { Metadata, Viewport } from 'next';
import { Fredoka } from 'next/font/google';
import type { ReactNode } from 'react';
import './globals.css';

const fredoka = Fredoka({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: 'Quien la pone',
  description: 'Juego de mesa musical: escanea QRs de Spotify y adivina la canción.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#e0f2fe',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${fredoka.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
