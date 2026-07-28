import type { Metadata } from 'next';
import { Fraunces, DM_Sans, Caveat } from 'next/font/google';
import './globals.css';
import Nav from '@/components/layout/Nav';
import Footer from '@/components/layout/Footer';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-handwriting',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Ansul Patel | Finance x Film',
  description: 'A cinematic portfolio bridging financial analysis with film, screenwriting, and narrative design.',
  openGraph: {
    title: 'Ansul Patel | Finance x Film',
    description: 'A cinematic portfolio bridging financial analysis with film, screenwriting, and narrative design.',
    url: 'https://ansulpatel.com',
    siteName: 'Ansul Patel',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable}`}>
      <body className="font-sans antialiased">
        <div className="film-grain" aria-hidden="true"></div>
        <Nav />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
