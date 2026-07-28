import type { Metadata } from "next";
import { Fraunces, DM_Sans, Caveat } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

/**
 * TODO: Ansul: swap this for your real domain once it is attached in Vercel,
 * for example "https://ansulpatel.com". Update the matching value in
 * src/app/sitemap.ts and src/app/robots.ts at the same time.
 */
const SITE_URL = "https://ansulpatel.vercel.app";

const SITE_TITLE = "Ansul Patel: Finance by day, film by heart";

const SITE_DESCRIPTION =
  "Ansul Patel is a Finance sophomore at Kennesaw State University who works at the seam between financial analysis and film. Selected work, three acts of experience, a film log, and a poster puzzle.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s | Ansul Patel",
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Ansul Patel",
    "Kennesaw State University",
    "finance student portfolio",
    "entertainment finance",
    "film finance",
    "screenwriting",
    "narrative design",
    "financial modeling",
    "production accounting",
  ],
  authors: [{ name: "Ansul Patel", url: SITE_URL }],
  creator: "Ansul Patel",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Ansul Patel",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  // Card stays "summary" on purpose: summary_large_image needs an image asset,
  // and this site ships no bitmap art.
  twitter: {
    card: "summary",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} ${caveat.variable}`}>
      <body className="bg-[var(--ink)] text-[var(--screen)] font-sans antialiased selection:bg-[var(--projector)] selection:text-[var(--ink)]">
        <div className="film-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
