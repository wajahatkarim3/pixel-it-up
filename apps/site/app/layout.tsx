import type { Metadata } from "next";
import { Geist, Geist_Mono, Jersey_15 } from "next/font/google";
import { Dock } from "@/components/Dock";
import { IconSheetProvider } from "@/components/IconSheet";
import { LookProvider, THEME_SCRIPT } from "@/components/Look";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { loadCatalog } from "@/lib/icons";
import { ogImage } from "@/lib/og";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

// Same type as heysole.app: Jersey 15 for display, Geist for text, Geist Mono for code. Self-hosted at build.
const disp = Jersey_15({ weight: "400", subsets: ["latin"], variable: "--font-disp" });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

const SITE_OG = ogImage("site", "Pixel It Up: animated pixel icons for React and SVG");
const TITLE = "Pixel It Up: animated pixel icons for React and SVG";
const DESCRIPTION = `${loadCatalog().entries.length} free, open-source animated pixel-art icons and brand logos for React, Next.js and plain SVG. Hover them, recolour them, give them faces.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s · Pixel It Up" },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Pixel It Up", title: TITLE, description: DESCRIPTION, url: "/", images: [SITE_OG] },
  twitter: { card: "summary_large_image", creator: "@WajahatKarim" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <LookProvider>
          <IconSheetProvider>
            <SiteNav />
            {children}
            <SiteFooter />
            <Dock />
          </IconSheetProvider>
        </LookProvider>
      </body>
    </html>
  );
}
