import type { Metadata } from "next";
import "./globals.css";
import { SHOP_INFO } from "@/data/shop";

export const metadata: Metadata = {
  title: `${SHOP_INFO.name} — Desi Sakhu Doors, Windows & Timber Calculator`,
  description:
    "Pure Desi Sakhu (Sal) wood for doors, U-type chaukhat frames, windows, and custom timber at ₹4,500 per CFT.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased print:bg-white">{children}</body>
    </html>
  );
}
