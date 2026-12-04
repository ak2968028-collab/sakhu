"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, FileSpreadsheet, Home, Images, MapPin, Pencil } from "lucide-react";
import { SHOP_INFO } from "@/data/shop";
import { useQuotation } from "@/context/QuotationContext";

const NAV_ITEMS = [
  { href: "/", label: "Home", Icon: Home },
  { href: "/draw", label: "Draw", Icon: Pencil },
  { href: "/quotation", label: "Quote", Icon: FileSpreadsheet },
  { href: "/photos", label: "Photos", Icon: Images },
  { href: "/location", label: "Map", Icon: MapPin },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { rate, combinedItems } = useQuotation();
  const isHome = pathname === "/";

  return (
    <div className="min-h-screen pb-20 md:pb-6 print:pb-0">
      {/* Compact App Header */}
      <header className="no-print sticky top-0 z-40 border-b border-[#e3d5c3] bg-[#faf6f0]/95 backdrop-blur-md">
        <div className="mx-auto flex w-[min(1160px,94%)] items-center justify-between gap-2.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {!isHome ? (
              <Link
                href="/"
                aria-label="Back to Home"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#e3d5c3] bg-white text-[#4a2c18] active:bg-[#f3eadc]"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
            ) : (
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#4a2c18] to-[#b97a45] text-xs font-extrabold tracking-wider text-white">
                SW
              </div>
            )}

            <Link href="/" className="min-w-0">
              <strong className="block truncate text-xs font-extrabold leading-tight text-[#241911] sm:text-base">
                {SHOP_INFO.name}
              </strong>
              <span className="block truncate text-[10px] font-medium text-[#655344] sm:text-xs">
                Desi Sakhu • Doors &amp; Windows
              </span>
            </Link>
          </div>

          <span className="shrink-0 rounded-full bg-[#4a2c18] px-2.5 py-1 text-[11px] font-bold text-[#ffd7a8] md:hidden">
            ₹{rate.toLocaleString("en-IN")}/sq.ft
          </span>

          <nav className="hidden items-center gap-5 text-sm font-semibold text-[#241911] md:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 transition ${
                    active
                      ? "bg-[#4a2c18] text-white"
                      : "text-[#241911] hover:bg-[#f3eadc] hover:text-[#a64b1e]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.href === "/quotation" && combinedItems.length > 0 && (
                    <span className="rounded-full bg-[#a64b1e] px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {combinedItems.length}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main>{children}</main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print fixed inset-x-0 bottom-0 z-50 border-t border-[#e3d5c3] bg-white/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-bold transition active:bg-[#f3eadc] ${
                  active ? "text-[#a64b1e]" : "text-[#4a2c18]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-[#a64b1e]" : "text-[#655344]"}`} />
                <span>{label}</span>
                {href === "/quotation" && combinedItems.length > 0 && (
                  <span className="absolute right-3 top-1 grid h-4 min-w-[16px] place-items-center rounded-full bg-[#a64b1e] px-1 text-[9px] font-extrabold text-white">
                    {combinedItems.length}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
