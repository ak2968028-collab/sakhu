"use client";

import { useEffect, useState } from "react";
import { Calculator, Plus } from "lucide-react";
import { SHOP_INFO } from "@/data/shop";
import { calculateTimberPrice, formatINR, sumFtIn } from "@/lib/timber";
import { ManualFrameDrawer, type DrawnWoodBar } from "@/components/ManualFrameDrawer";
import {
  QuotationBuilder,
  createSampleQuotationItems,
  type QuotationItem,
} from "@/components/QuotationBuilder";

export type CalcTab = "draw" | "single";

function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
}: {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
      {label && <span>{label}</span>}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-sm font-semibold text-[#241911] focus:border-[#a64b1e] focus:outline-none focus:ring-2 focus:ring-[#a64b1e]/20"
      />
    </label>
  );
}

export function TimberCalculator() {
  const [activeTab, setActiveTab] = useState<CalcTab>("draw");
  const [rate, setRate] = useState<number>(SHOP_INFO.ratePerUnit);

  // Single Wood Piece State
  const [singleFt, setSingleFt] = useState(7);
  const [singleIn, setSingleIn] = useState(0);
  const [singleW, setSingleW] = useState(5);
  const [singleB, setSingleB] = useState(3);
  const [singleQty, setSingleQty] = useState(1);

  // Pre-load the exact PDF quotation example
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>(() =>
    createSampleQuotationItems()
  );

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<CalcTab>;
      if (custom.detail) {
        setActiveTab(custom.detail);
      }
    };
    window.addEventListener("open-calc-tab", handler);
    return () => window.removeEventListener("open-calc-tab", handler);
  }, []);

  const singleLen = sumFtIn([{ ft: singleFt, inch: singleIn }]);
  const singleCalc = calculateTimberPrice(singleLen.decimalFt, singleW, singleB, rate, singleQty);

  const addFrameToQuotation = (item: {
    title: string;
    spec: string;
    sectionLabel: string;
    sizeSummary: string;
    qty: number;
    cft: number;
    price: number;
    bars: DrawnWoodBar[];
  }) => {
    const unitPrice = item.qty > 0 ? Math.round((item.price / item.qty) * 100) / 100 : item.price;
    setQuotationItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        description: item.title,
        sizeLine: item.sizeSummary,
        sectionLabel: item.sectionLabel,
        qty: item.qty,
        unitPrice,
        bars: item.bars,
      },
    ]);
    document.getElementById("quotation-sheet")?.scrollIntoView({ behavior: "smooth" });
  };

  const addQuotationItem = (item: Omit<QuotationItem, "id">) => {
    setQuotationItems((prev) => [...prev, { ...item, id: `${Date.now()}-${Math.random()}` }]);
  };

  return (
    <section id="calculator" className="border-y border-[#e3d5c3] bg-[#f3eadc] py-14 print:border-0 print:bg-white print:py-0">
      <div className="mx-auto w-[min(1160px,92%)]">
        <div className="no-print mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#e6d2b8] px-3 py-1 text-xs font-bold text-[#4a2c18]">
              <Calculator className="h-3.5 w-3.5" />
              Draw Frame &amp; Build Quotation
            </div>
            <h2 className="text-2xl font-bold text-[#4a2c18] sm:text-3xl">
              Manual Frame Designer &amp; Quotation Bill
            </h2>
            <p className="mt-1 text-sm text-[#655344]">
              Draw any door, window, or custom shape, enter sizes for each drawn piece, and generate your printable bill.
            </p>
          </div>
          <div className="min-w-[190px]">
            <NumberInput
              label="Sakhu Rate (₹)"
              value={rate}
              onChange={(v) => setRate(Math.max(1, v))}
              min={1}
              step={50}
            />
          </div>
        </div>

        <div className="no-print overflow-hidden rounded-2xl border border-[#e3d5c3] bg-white shadow-lg">
          {/* Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-[#e3d5c3] bg-[#efe4d4] p-2">
            {(
              [
                { id: "draw", label: "Draw Door / Window Frame" },
                { id: "single", label: "Single Wood Piece" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 basis-[210px] cursor-pointer rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  activeTab === tab.id
                    ? "bg-white text-[#4a2c18] shadow-sm"
                    : "text-[#655344] hover:bg-white/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-5 sm:p-6">
            {activeTab === "draw" && (
              <ManualFrameDrawer rate={rate} onAddToEstimate={addFrameToQuotation} />
            )}

            {activeTab === "single" && (
              <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
                <div className="flex flex-col gap-4">
                  <div className="rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#4a2c18]">Single Wood Dimensions</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { label: '7ft × 5" × 3"', vals: [7, 0, 5, 3] },
                          { label: '7ft × 4" × 3"', vals: [7, 0, 4, 3] },
                          { label: '8ft × 6" × 3"', vals: [8, 0, 6, 3] },
                        ].map((p) => (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => {
                              setSingleFt(p.vals[0]);
                              setSingleIn(p.vals[1]);
                              setSingleW(p.vals[2]);
                              setSingleB(p.vals[3]);
                            }}
                            className="cursor-pointer rounded-full border border-[#e3d5c3] bg-white px-2.5 py-1 text-xs font-semibold text-[#4a2c18] hover:border-[#a64b1e] hover:text-[#a64b1e]"
                          >
                            {p.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <NumberInput label="Length (Feet)" value={singleFt} onChange={setSingleFt} step={0.5} />
                      <NumberInput label="Extra Inches" value={singleIn} onChange={setSingleIn} max={11.9} step={0.5} />
                      <NumberInput label="Width (Inches)" value={singleW} onChange={setSingleW} min={0.5} step={0.25} />
                      <NumberInput label="Breadth / Thick (In)" value={singleB} onChange={setSingleB} min={0.5} step={0.25} />
                      <NumberInput
                        label="Quantity (Pieces)"
                        value={singleQty}
                        onChange={(v) => setSingleQty(Math.max(1, Math.floor(v)))}
                        min={1}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      addQuotationItem({
                        description: "Desi Sakhu Wood",
                        sizeLine: `${singleLen.normFt}'-${singleLen.normIn}" Length`,
                        sectionLabel: `${singleW}" × ${singleB}"`,
                        qty: singleQty,
                        unitPrice: Math.round(singleCalc.priceOne * 100) / 100,
                      });
                      document.getElementById("quotation-sheet")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-[#a64b1e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#883b15]"
                  >
                    <Plus className="h-4 w-4" />
                    Add Wood to Quotation
                  </button>
                </div>

                <div className="flex flex-col gap-4 rounded-2xl border border-[#e3d5c3] bg-[#fcfaf7] p-5">
                  <div className="grid place-items-center rounded-xl border border-[#e3d5c3] bg-white p-3">
                    <svg viewBox="0 0 280 120" className="w-full max-w-[280px]" aria-label="Single timber beam diagram">
                      <polygon points="30,45 205,25 250,42 75,62" fill="#d9a875" stroke="#4a2c18" strokeWidth="2" />
                      <polygon points="30,45 75,62 75,92 30,75" fill="#9d6336" stroke="#4a2c18" strokeWidth="2" />
                      <polygon points="75,62 250,42 250,72 75,92" fill="#bc7f49" stroke="#4a2c18" strokeWidth="2" />
                      <text x="155" y="88" fontSize="12" fontWeight="700" fill="#241911" textAnchor="middle">
                        L = {singleLen.normFt}&apos; {singleLen.normIn}&quot;
                      </text>
                      <text x="52" y="108" fontSize="11" fontWeight="700" fill="#7c4a26" textAnchor="middle">
                        {singleW}&quot; × {singleB}&quot;
                      </text>
                    </svg>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between border-b border-dashed border-[#e3d5c3] pb-1.5">
                      <span className="text-[#655344]">Total Length</span>
                      <strong className="text-[#241911]">
                        {singleLen.normFt} ft {singleLen.normIn} in
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#655344]">Section</span>
                      <strong className="text-[#241911]">
                        {singleW}&quot; × {singleB}&quot;
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#4a2c18] px-4 py-3.5 text-white">
                    <div>
                      <span className="block text-xs text-[#e4c4a2]">Wood Price</span>
                      <strong className="text-2xl">₹{formatINR(singleCalc.priceTotal)}</strong>
                    </div>
                    <span className="text-xs text-[#e4c4a2]">
                      {singleQty} {singleQty === 1 ? "piece" : "pieces"}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quotation Builder matching PDF */}
        <QuotationBuilder
          items={quotationItems}
          onAddItem={addQuotationItem}
          onRemoveItem={(id) => setQuotationItems((prev) => prev.filter((x) => x.id !== id))}
          onClear={() => setQuotationItems([])}
          onLoadSample={() => setQuotationItems(createSampleQuotationItems())}
          onUpdateItem={(id, patch) =>
            setQuotationItems((prev) =>
              prev.map((x) => (x.id === id ? { ...x, ...patch } : x))
            )
          }
        />
      </div>
    </section>
  );
}
