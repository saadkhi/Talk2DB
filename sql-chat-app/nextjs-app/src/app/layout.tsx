import type { Metadata } from "next";
import type { Viewport } from "next";
import "./globals.css";
import Providers from "@/components/Providers";

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(configuredSiteUrl ? { metadataBase: new URL(configuredSiteUrl) } : {}),
  title: "Talk2DB: AI SQL assistant for PostgreSQL",
  description: "Ask questions in plain English, review generated SQL for PostgreSQL, and explore results in one workspace.",
  openGraph: {
    title: "Talk2DB: AI SQL assistant for PostgreSQL",
    description: "Ask questions in plain English, review generated SQL for PostgreSQL, and explore results in one workspace.",
    type: "website",
    images: ["/share.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Talk2DB: AI SQL assistant for PostgreSQL",
    description: "Ask questions in plain English, review generated SQL for PostgreSQL, and explore results in one workspace.",
    images: ["/share.jpg"],
  },
  icons: { icon: "/icon.png" },
  other: {
    "page-type": "software",
    "site-kind": "software",
    category: "PostgreSQL SQL assistant",
  },
};

export const viewport: Viewport = { themeColor: "#0f0f0f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-type="software" data-radius="soft" data-buttons="pill" data-motion data-ground="sky" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Chivo:wght@400..700&family=Chivo+Mono:wght@400..500&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/base.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/backgrounds/backgrounds.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <style dangerouslySetInnerHTML={{ __html: ":root{--p-bg:#0f0f0f;--p-surface:#1a1a1a;--p-ink:#fff;--p-muted:#8f8f8f;--p-accent:#dafa9c;--p-accent-ink:#0f0f0f;--p-action:#dafa9c;--p-action-ink:#0f0f0f;--p-inv-bg:#fff;--p-inv-surface:#ececec;--p-inv-ink:#0f0f0f;--p-inv-muted:#5f5f5f;--p-inv-accent:#0f0f0f;--p-inv-accent-ink:#fff;--p-inv-action:#0f0f0f;--p-inv-action-ink:#fff;--font-display:'Chivo',system-ui,sans-serif;--font-text:'Chivo',system-ui,sans-serif;--font-mono:'Chivo Mono',ui-monospace,'SFMono-Regular',Menlo,Consolas,monospace;--display-weight:400;--display-tracking:-.03em;--display-tracking-xl:-.04em;--ly-scale:.96}" }} />
      </head>
      <body>
        {/* Taste design deal: nav-centre, footer-statement, close-type, space rhythm, pill buttons, dots mark; centred UI hero; soot-pale-lime palette; Chivo and Chivo Mono; soft radius; sky lit ground; grain-gradient effect; liquid-type and letters-assemble moments. */}
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
