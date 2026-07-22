import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";

const serif = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600"],
});

const sans = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Chronos 3D — Bespoke Timepiece Configurator",
  description:
    "Design your own luxury watch in real-time 3D: case metals, dials, bezels and straps with live pricing.",
  openGraph: {
    title: "Chronos 3D — Bespoke Timepiece Configurator",
    description:
      "A real-time 3D luxury watch configurator. Every configuration has a shareable URL.",
    images: ["/og.png"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Chronos 3D — Bespoke Timepiece Configurator",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#0a0a0c] font-sans text-[#e8e4da]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
