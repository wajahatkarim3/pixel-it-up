import type { Metadata } from "next";
import { Geist, Geist_Mono, Jersey_15 } from "next/font/google";
import { Dock } from "@/components/Dock";
import { LookProvider, THEME_SCRIPT } from "@/components/Look";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";
import { loadCatalog } from "@/lib/icons";
import "./globals.css";

// Same type as heysole.app: Jersey 15 for display, Geist for text, Geist Mono for code. Self-hosted at build.
const disp = Jersey_15({ weight: "400", subsets: ["latin"], variable: "--font-disp" });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Pixel It Up: animated pixel icons for React and SVG", template: "%s · Pixel It Up" },
  description: `${loadCatalog().entries.length} free, open-source animated pixel-art icons and brand logos for React, Next.js and plain SVG. Hover them, recolour them, give them faces.`,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <LookProvider>
          <SiteNav />
          {children}
          <SiteFooter />
          <Dock />
        </LookProvider>
      </body>
    </html>
  );
}
