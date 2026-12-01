import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pixel It Up: animated pixel-art icons for React, Compose and SwiftUI",
  description:
    "Free, open-source pixel-art icons that move. Hover to play. Copy for React, Jetpack Compose, SwiftUI or plain SVG.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
