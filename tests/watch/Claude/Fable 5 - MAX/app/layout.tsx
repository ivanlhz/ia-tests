import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AURELIS — Chronographe No. 01 | Time, engineered by hand",
  description:
    "A limited mechanical chronograph designed and assembled in Switzerland. Calibre A01 — 312 components, one precise movement. Explore the watch in an interactive 3D presentation.",
  keywords: ["AURELIS", "chronograph", "mechanical watch", "Calibre A01", "Swiss watchmaking"],
  openGraph: {
    title: "AURELIS — Chronographe No. 01",
    description: "Time, engineered by hand. Calibre A01 — 312 components. One precise movement.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080706",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
