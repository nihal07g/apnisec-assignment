import type { Metadata } from "next";

import "./globals.css";

class AppUrlProvider {
  public getBaseUrl(): string {
    const explicit = process.env.NEXT_PUBLIC_APP_URL;
    if (explicit && explicit.trim().length > 0) return explicit.trim();

    const vercel = process.env.VERCEL_URL;
    if (vercel && vercel.trim().length > 0) return `https://${vercel.trim()}`;

    return "http://localhost:3000";
  }
}

export const metadata: Metadata = {
  metadataBase: new URL(new AppUrlProvider().getBaseUrl()),
  title: {
    default: "ApniSec — Cybersecurity Services",
    template: "%s — ApniSec",
  },
  description: "ApniSec helps teams ship securely with cloud security, VAPT, and red team assessments.",
  applicationName: "ApniSec",
  robots: { index: true, follow: true },
  openGraph: {
    title: "ApniSec — Cybersecurity Services",
    description: "Cloud security, VAPT, and red team assessments for modern teams.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ApniSec — Cybersecurity Services",
    description: "Cloud security, VAPT, and red team assessments for modern teams.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
