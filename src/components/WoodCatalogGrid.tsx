"use client";

import { WOOD_CATALOG } from "@/data/shop";
import { DoorOpen, Grid2x2, Layers, PanelTop } from "lucide-react";

const ICONS = {
  "u-door": DoorOpen,
  "window-frame": Grid2x2,
  "sakhu-beams": Layers,
  shutters: PanelTop,
} as const;

export function WoodCatalogGrid() {
  const openTab = (tab: "draw" | "single") => {
    window.dispatchEvent(new CustomEvent("open-calc-tab", { detail: tab }));
    document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {WOOD_CATALOG.map((item) => {
        const Icon = ICONS[item.id as keyof typeof ICONS] ?? Layers;
        return (
          <article
            key={item.id}
            className="flex flex-col gap-3 rounded-2xl border border-[#e3d5c3] bg-white p-5 shadow-sm"
          >
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#f3eadc] text-[#4a2c18]">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#4a2c18]">{item.title}</h3>
              <p className="text-xs font-semibold text-[#a64b1e]">{item.subtitle}</p>
            </div>
            <p className="flex-1 text-sm text-[#655344]">{item.description}</p>
            <div className="flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#f3eadc] px-2 py-0.5 text-xs font-semibold text-[#4a2c18]"
                >
                  {tag}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => openTab(item.calculatorTab)}
              className="mt-1 cursor-pointer rounded-xl border border-[#e3d5c3] bg-white px-3.5 py-2 text-xs font-bold text-[#4a2c18] transition hover:border-[#7c4a26] hover:bg-[#f3eadc]"
            >
              Price {item.defaultSection}
            </button>
          </article>
        );
      })}
    </div>
  );
}
