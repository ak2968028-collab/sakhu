"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DoorOpen,
  FileSpreadsheet,
  Grid2x2,
  Images,
  Layers,
  MapPin,
  PanelTop,
  Pencil,
} from "lucide-react";
import { SHOP_INFO, WOOD_CATALOG } from "@/data/shop";
import { useQuotation } from "@/context/QuotationContext";

const WOOD_ICONS: Record<string, { shortLabel: string; Icon: typeof DoorOpen }> = {
  "u-door": { shortLabel: "U-Door", Icon: DoorOpen },
  "window-frame": { shortLabel: "Window", Icon: Grid2x2 },
  "sakhu-beams": { shortLabel: "Beams", Icon: Layers },
  shutters: { shortLabel: "Shutter", Icon: PanelTop },
};

export function HomeDashboard({ photoCount }: { photoCount: number }) {
  const router = useRouter();
  const { rate, combinedItems, selectWoodPreset } = useQuotation();

  const openWoodInDraw = (item: (typeof WOOD_CATALOG)[number]) => {
    selectWoodPreset(item.calculatorTab, item.widthIn, item.breadthIn);
    router.push("/draw");
  };

  return (
    <div className="mx-auto w-[min(920px,94%)] space-y-4 py-4 sm:py-6">
      {/* Compact Banking-App Style Rate Card */}
      <div className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#4a2c18] to-[#7c4a26] p-4 text-white shadow-md sm:p-5">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#e4c4a2] sm:text-xs">
            Desi Sakhu (Sal) Rate
          </div>
          <div className="mt-0.5 text-2xl font-extrabold sm:text-3xl">
            ₹{rate.toLocaleString("en-IN")}{" "}
            <span className="text-xs font-medium text-[#e4c4a2] sm:text-sm">/ sq.ft</span>
          </div>
        </div>

        <Link
          href="/draw"
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#a64b1e] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#883b15] sm:text-sm"
        >
          <Pencil className="h-3.5 w-3.5" />
          Draw Frame
        </Link>
      </div>

      {/* Section 1: Wood & Frame Icons (4-col BOI Neo style) */}
      <div className="rounded-2xl border border-[#e3d5c3] bg-white p-3.5 shadow-sm sm:p-4">
        <div className="mb-2.5 flex items-center justify-between px-0.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4a2c18]">
            Wood &amp; Frames
          </span>
          <span className="text-[11px] font-semibold text-[#a64b1e]">Tap to draw</span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {WOOD_CATALOG.map((item) => {
            const cfg = WOOD_ICONS[item.id] ?? { shortLabel: item.title, Icon: Layers };
            const Icon = cfg.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => openWoodInDraw(item)}
                className="flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl bg-[#faf6f0] p-2.5 text-center transition hover:bg-[#f3eadc] active:scale-95"
              >
                <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f0e2cf] text-[#4a2c18] sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <span className="text-[11px] font-bold leading-tight text-[#241911] sm:text-xs">
                  {cfg.shortLabel}
                </span>
                <span className="text-[10px] font-semibold text-[#655344]">
                  {item.defaultSection}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 2: Shop Services Icons (4-col BOI Neo style) */}
      <div className="rounded-2xl border border-[#e3d5c3] bg-white p-3.5 shadow-sm sm:p-4">
        <div className="mb-2.5 px-0.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#4a2c18]">
            Shop Tools
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          <Link
            href="/draw"
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#faf6f0] p-2.5 text-center transition hover:bg-[#f3eadc] active:scale-95"
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#a64b1e] text-white sm:h-12 sm:w-12">
              <Pencil className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <span className="text-[11px] font-bold leading-tight text-[#241911] sm:text-xs">
              Draw Frame
            </span>
          </Link>

          <Link
            href="/quotation"
            className="relative flex flex-col items-center gap-1.5 rounded-2xl bg-[#faf6f0] p-2.5 text-center transition hover:bg-[#f3eadc] active:scale-95"
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#4a2c18] text-white sm:h-12 sm:w-12">
              <FileSpreadsheet className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <span className="text-[11px] font-bold leading-tight text-[#241911] sm:text-xs">
              Quotation
            </span>
            {combinedItems.length > 0 && (
              <span className="rounded-full bg-[#a64b1e] px-1.5 py-0.5 text-[9px] font-bold text-white">
                {combinedItems.length} item{combinedItems.length === 1 ? "" : "s"}
              </span>
            )}
          </Link>

          <Link
            href="/photos"
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#faf6f0] p-2.5 text-center transition hover:bg-[#f3eadc] active:scale-95"
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f0e2cf] text-[#4a2c18] sm:h-12 sm:w-12">
              <Images className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <span className="text-[11px] font-bold leading-tight text-[#241911] sm:text-xs">
              Photos
            </span>
            <span className="text-[10px] font-semibold text-[#655344]">{photoCount}</span>
          </Link>

          <Link
            href="/location"
            className="flex flex-col items-center gap-1.5 rounded-2xl bg-[#faf6f0] p-2.5 text-center transition hover:bg-[#f3eadc] active:scale-95"
          >
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#f0e2cf] text-[#4a2c18] sm:h-12 sm:w-12">
              <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <span className="text-[11px] font-bold leading-tight text-[#241911] sm:text-xs">
              Shop Map
            </span>
          </Link>
        </div>
      </div>

      {/* Compact Shop Footer Info */}
      <div className="rounded-2xl border border-[#e3d5c3] bg-white px-4 py-3 text-xs text-[#655344]">
        <div className="font-bold text-[#4a2c18]">{SHOP_INFO.name}</div>
        <div className="mt-0.5">{SHOP_INFO.address}</div>
        <div className="mt-0.5 font-semibold">GSTIN: {SHOP_INFO.gstin}</div>
      </div>
    </div>
  );
}
