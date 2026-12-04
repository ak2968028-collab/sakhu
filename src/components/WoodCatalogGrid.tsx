"use client";

import { useState } from "react";
import { DoorOpen, Grid2x2, Layers, PanelTop } from "lucide-react";
import { WOOD_CATALOG } from "@/data/shop";

const TILE_CONFIG: Record<
  string,
  { shortLabel: string; Icon: typeof DoorOpen }
> = {
  "u-door": { shortLabel: "U-Door", Icon: DoorOpen },
  "window-frame": { shortLabel: "Window", Icon: Grid2x2 },
  "sakhu-beams": { shortLabel: "Beams", Icon: Layers },
  shutters: { shortLabel: "Shutter", Icon: PanelTop },
};

export function WoodCatalogGrid() {
  const [selectedId, setSelectedId] = useState(WOOD_CATALOG[0].id);

  const handleSelect = (item: (typeof WOOD_CATALOG)[number]) => {
    setSelectedId(item.id);
    window.dispatchEvent(
      new CustomEvent("open-calc-tab", {
        detail: {
          tab: item.calculatorTab,
          widthIn: item.widthIn,
          breadthIn: item.breadthIn,
        },
      })
    );
    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="rounded-2xl border border-[#e3d5c3] bg-white p-3.5 shadow-sm sm:p-4">
      <div className="mb-2.5 flex items-center justify-between px-0.5">
        <span className="text-xs font-bold uppercase tracking-wider text-[#4a2c18]">
          Select Wood / Frame
        </span>
        <span className="text-[11px] font-semibold text-[#a64b1e]">Tap icon to open</span>
      </div>

      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {WOOD_CATALOG.map((item) => {
          const cfg = TILE_CONFIG[item.id] ?? { shortLabel: item.title, Icon: Layers };
          const Icon = cfg.Icon;
          const isActive = selectedId === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item)}
              className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition active:scale-95 ${
                isActive
                  ? "border-[#a64b1e] bg-[#fff7ef] shadow-xs"
                  : "border-transparent bg-[#faf6f0] hover:border-[#decbb3]"
              }`}
            >
              <div
                className={`grid h-11 w-11 place-items-center rounded-2xl transition sm:h-12 sm:w-12 ${
                  isActive
                    ? "bg-[#a64b1e] text-white"
                    : "bg-[#f0e2cf] text-[#4a2c18]"
                }`}
              >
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
  );
}
