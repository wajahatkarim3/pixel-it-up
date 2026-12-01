import type { Metadata } from "next";
import { Geist, Geist_Mono, Jersey_15 } from "next/font/google";
import "./globals.css";

// Same type as heysole.app: Jersey 15 for display, Geist for text, Geist Mono for code. Self-hosted at build.
const disp = Jersey_15({ weight: "400", subsets: ["latin"], variable: "--font-disp" });
const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Pixel It Up: pixel icons that come alive",
  description:
    "Free, open-source animated pixel-art icons for React, Jetpack Compose and SwiftUI. Hover them, poke them, give them faces.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${disp.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
