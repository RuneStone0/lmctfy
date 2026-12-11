import { SITE_ORIGIN, withBase } from "@/src/lib/site";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/src/lib/copy";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.origin),
  title: {
    default: "LMCTFY, let me Claude that for you",
    template: "%s | LMCTFY",
  },
  description: SITE.description,
  applicationName: SITE.name,
  alternates: { canonical: `${SITE_ORIGIN}/` },
  openGraph: {
    type: "website",
    url: SITE.origin,
    siteName: SITE.name,
    title: "Let me Claude that for you",
    description: SITE.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Let me Claude that for you",
    description: SITE.description,
  },
  icons: {
    icon: [{ url: withBase("/icon.svg"), type: "image/svg+xml" }],
    apple: [{ url: withBase("/icon.svg") }],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0a09" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="backdrop" aria-hidden />
        <div className="grid-lines" aria-hidden />
        {children}
      </body>
    </html>
  );
}
