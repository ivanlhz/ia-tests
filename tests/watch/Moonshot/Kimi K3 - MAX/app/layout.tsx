import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AURELIS — Chronographe No. 01",
  description:
    "A limited expression of mechanical precision. Explore the Calibre A01 in real time: 312 components, rendered and disassembled live in your browser.",
};

export const viewport: Viewport = {
  themeColor: "#080706",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="bg-ink font-sans text-bone antialiased">
        <a
          href="#specs"
          className="sr-only z-[70] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:border focus:border-champagne focus:bg-ink focus:px-4 focus:py-2 focus:text-[11px] focus:uppercase focus:tracking-label focus:text-champagne"
        >
          Skip to specifications
        </a>
        {children}
      </body>
    </html>
  );
}
