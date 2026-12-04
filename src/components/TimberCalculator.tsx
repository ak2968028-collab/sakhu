"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { SHOP_INFO } from "@/data/shop";
import { calculateTimberPrice, formatINR, sumFtIn } from "@/lib/timber";
import { ManualFrameDrawer, type LiveFrameData } from "@/components/ManualFrameDrawer";
import { QuotationBuilder, type QuotationItem } from "@/components/QuotationBuilder";

export type CalcTab = "draw" | "single";

function NumberInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  integer = false,
}: {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  min?: number;
  max?: number;
  step?: number;
  integer?: boolean;
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
      {label && <span>{label}</span>}
      <input
        type="number"
        inputMode={integer ? "numeric" : "decimal"}
        min={min}
        max={max}
        step={step}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="min-h-[42px] w-full rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-semibold text-[#241911] focus:border-[#a64b1e] focus:outline-none focus:ring-2 focus:ring-[#a64b1e]/20 sm:text-sm"
      />
    </label>
  );
}

export function TimberCalculator() {
  const [activeTab, setActiveTab] = useState<CalcTab>("draw");
  const [rate, setRate] = useState<number>(SHOP_INFO.ratePerUnit);
  const [presetSection, setPresetSection] = useState<{
    widthIn: number;
    breadthIn: number;
    nonce: number;
  } | null>(null);

  // Single Wood Piece State
  const [singleFt, setSingleFt] = useState(7);
  const [singleIn, setSingleIn] = useState(0);
  const [singleW, setSingleW] = useState(5);
  const [singleB, setSingleB] = useState(3);
  const [singleQty, setSingleQty] = useState(1);

  // Saved items in the quotation + real-time active frame synced live
  const [savedItems, setSavedItems] = useState<QuotationItem[]>([]);
  const [liveFrame, setLiveFrame] = useState<LiveFrameData | null>(null);
  const [showLiveInQuotation, setShowLiveInQuotation] = useState(true);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<
        CalcTab | { tab: CalcTab; widthIn?: number; breadthIn?: number }
      >;
      if (!custom.detail) return;
      if (typeof custom.detail === "string") {
        setActiveTab(custom.detail);
      } else {
        setActiveTab(custom.detail.tab);
        if (custom.detail.widthIn && custom.detail.breadthIn) {
          setPresetSection({
            widthIn: custom.detail.widthIn,
            breadthIn: custom.detail.breadthIn,
            nonce: Date.now(),
          });
          setSingleW(custom.detail.widthIn);
          setSingleB(custom.detail.breadthIn);
        }
      }
    };
    window.addEventListener("open-calc-tab", handler);
    return () => window.removeEventListener("open-calc-tab", handler);
  }, []);

  const handleLiveChange = useCallback((data: LiveFrameData, userInteracted: boolean) => {
    setLiveFrame(data);
    if (userInteracted) {
      setShowLiveInQuotation(true);
    }
  }, []);

  const singleLen = sumFtIn([{ ft: singleFt, inch: singleIn }]);
  const singleCalc = calculateTimberPrice(singleLen.decimalFt, singleW, singleB, rate, singleQty);

  const combinedItems = useMemo(() => {
    const list: QuotationItem[] = [...savedItems];
    if (showLiveInQuotation && liveFrame && liveFrame.hasValidLength) {
      list.push({
        id: "live-current-frame",
        description: liveFrame.title,
        sizeLine: liveFrame.sizeSummary,
        sectionLabel: liveFrame.sectionLabel,
        qty: liveFrame.qty,
        unitPrice: liveFrame.unitPrice,
        bars: liveFrame.bars,
        isLive: true,
      });
    }
    return list;
  }, [savedItems, showLiveInQuotation, liveFrame]);

  const handleSaveCurrentAndAddAnother = (data: LiveFrameData) => {
    if (!data.hasValidLength) return;
    setSavedItems((prev) => [
      ...prev,
      {
        id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        description: data.title,
        sizeLine: data.sizeSummary,
        sectionLabel: data.sectionLabel,
        qty: data.qty,
        unitPrice: data.unitPrice,
        bars: data.bars,
      },
    ]);
    setShowLiveInQuotation(false);
    document.getElementById("quotation-sheet")?.scrollIntoView({ behavior: "smooth" });
  };

  const addQuotationItem = (item: Omit<QuotationItem, "id">) => {
    setSavedItems((prev) => [
      ...prev,
      { ...item, id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (id === "live-current-frame") {
      setShowLiveInQuotation(false);
      return;
    }
    setSavedItems((prev) => prev.filter((x) => x.id !== id));
  };

  const handleUpdateItem = (id: string, patch: Partial<QuotationItem>) => {
    if (id === "live-current-frame") {
      if (liveFrame) {
        setSavedItems((prev) => [
          ...prev,
          {
            id: `saved-${Date.now()}`,
            description: patch.description ?? liveFrame.title,
            sizeLine: patch.sizeLine ?? liveFrame.sizeSummary,
            sectionLabel: patch.sectionLabel ?? liveFrame.sectionLabel,
            qty: patch.qty ?? liveFrame.qty,
            unitPrice: patch.unitPrice ?? liveFrame.unitPrice,
            bars: liveFrame.bars,
          },
        ]);
        setShowLiveInQuotation(false);
      }
      return;
    }
    setSavedItems((prev) => prev.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  return (
    <section
      id="calculator"
      className="border-y border-[#e3d5c3] bg-[#f3eadc] py-6 sm:py-10 print:border-0 print:bg-white print:py-0"
    >
      <div className="mx-auto w-[min(1160px,94%)]">
        <div className="no-print mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#4a2c18] sm:text-2xl">
              Draw Frame &amp; Quotation
            </h2>
            <p className="text-xs text-[#655344]">
              Draw lines, enter sizes, and print or share quotation.
            </p>
          </div>
          <div className="w-[130px] sm:w-[170px]">
            <NumberInput
              label="Rate (₹)"
              value={rate}
              onChange={(v) => setRate(Math.max(1, v))}
              min={1}
              step={50}
            />
          </div>
        </div>

        <div className="no-print overflow-hidden rounded-2xl border border-[#e3d5c3] bg-white shadow-lg">
          <div className="grid grid-cols-2 gap-1.5 border-b border-[#e3d5c3] bg-[#efe4d4] p-2">
            {(
              [
                { id: "draw", label: "Draw Frame" },
                { id: "single", label: "Single Wood" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] cursor-pointer rounded-xl px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                  activeTab === tab.id
                    ? "bg-white text-[#4a2c18] shadow-sm"
                    : "text-[#655344] hover:bg-white/50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-3.5 sm:p-6">
            {activeTab === "draw" && (
              <ManualFrameDrawer
                rate={rate}
                presetSection={presetSection}
                onAddToQuotation={handleSaveCurrentAndAddAnother}
                onLiveChange={handleLiveChange}
              />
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

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <NumberInput label="Length (Feet)" value={singleFt} onChange={setSingleFt} step={0.5} />
                      <NumberInput label="Extra Inches" value={singleIn} onChange={setSingleIn} max={11.9} step={0.5} />
                      <NumberInput label="Width (Inches)" value={singleW} onChange={setSingleW} min={0.5} step={0.25} />
                      <NumberInput label="Breadth / Thick (In)" value={singleB} onChange={setSingleB} min={0.5} step={0.25} />
                      <NumberInput
                        label="Quantity (Pieces)"
                        value={singleQty}
                        onChange={(v) => setSingleQty(Math.max(1, Math.floor(v)))}
                        min={1}
                        integer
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
                    className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a64b1e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#883b15] sm:w-fit"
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

        {/* Real-Time White A4 Quotation */}
        <QuotationBuilder
          items={combinedItems}
          onAddItem={addQuotationItem}
          onRemoveItem={handleRemoveItem}
          onClear={() => {
            setSavedItems([]);
            setShowLiveInQuotation(false);
          }}
          onUpdateItem={handleUpdateItem}
        />
      </div>
    </section>
  );
}
