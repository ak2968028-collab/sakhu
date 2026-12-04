import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SHOP_INFO } from "@/data/shop";
import { QuotationProvider } from "@/context/QuotationContext";
import { AppShell } from "@/components/AppShell";
import { PwaRegister } from "@/components/PwaRegister";

export const metadata: Metadata = {
  title: `${SHOP_INFO.name} — Desi Sakhu Doors, Windows & Timber`,
  description:
    "Pure Desi Sakhu (Sal) wood for doors, U-type chaukhat frames, windows, and custom timber quotations.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Sakhu Wood",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#4a2c18",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased print:bg-white">
        <PwaRegister />
        <QuotationProvider>
          <AppShell>{children}</AppShell>
        </QuotationProvider>
      </body>
    </html>
  );
}
