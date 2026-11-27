import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Instrument_Serif, Inter } from "next/font/google";
import { BRAND } from "@/data/brand";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${BRAND.name} — Heavyweight Fleece`,
  description: "Heavyweight 480gsm brushed fleece hoodies. Cut oversized. Made to last.",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: BRAND.name },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f1ec",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${instrument.variable} ${inter.variable} h-full antialiased`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
