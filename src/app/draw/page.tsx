"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileSpreadsheet, Plus } from "lucide-react";
import { calculateTimberPrice, formatINR, sumFtIn } from "@/lib/timber";
import { ManualFrameDrawer } from "@/components/ManualFrameDrawer";
import { useQuotation } from "@/context/QuotationContext";

export default function DrawPage() {
  const router = useRouter();
  const {
    rate,
    setRate,
    activeDrawTab,
    setActiveDrawTab,
    presetSection,
    combinedItems,
    setLiveFrameData,
    saveCurrentFrame,
    addQuotationItem,
  } = useQuotation();

  const [singleFt, setSingleFt] = useState(7);
  const [singleIn, setSingleIn] = useState(0);
  const [singleW, setSingleW] = useState(presetSection?.widthIn ?? 5);
  const [singleB, setSingleB] = useState(presetSection?.breadthIn ?? 3);
  const [singleQty, setSingleQty] = useState(1);

  const singleLen = sumFtIn([{ ft: singleFt, inch: singleIn }]);
  const singleCalc = calculateTimberPrice(singleLen.decimalFt, singleW, singleB, rate, singleQty);

  return (
    <div className="mx-auto w-[min(1100px,94%)] py-4 sm:py-6">
      {/* Top Bar Controls */}
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-[#4a2c18] sm:text-2xl">Draw Wood Frame</h1>
          <p className="text-xs text-[#655344]">Draw lines &amp; enter sizes — then open Quotation</p>
        </div>

        <div className="flex items-end gap-2">
          <label className="flex flex-col gap-1 text-[11px] font-bold text-[#655344]">
            <span>Rate (₹)</span>
            <input
              type="number"
              inputMode="decimal"
              min={1}
              step={50}
              value={rate}
              onChange={(e) => setRate(Math.max(1, parseFloat(e.target.value) || 4500))}
              className="min-h-[40px] w-24 rounded-xl border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-base font-bold text-[#241911] sm:w-28 sm:text-sm"
            />
          </label>

          <Link
            href="/quotation"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#4a2c18] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#382111]"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Quotation ({combinedItems.length})</span>
          </Link>
        </div>
      </div>

      {/* Mode Switcher + Canvas */}
      <div className="overflow-hidden rounded-2xl border border-[#e3d5c3] bg-white shadow-md">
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
              onClick={() => setActiveDrawTab(tab.id)}
              className={`min-h-[42px] cursor-pointer rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                activeDrawTab === tab.id
                  ? "bg-white text-[#4a2c18] shadow-sm"
                  : "text-[#655344] hover:bg-white/50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-3.5 sm:p-6">
          {activeDrawTab === "draw" && (
            <ManualFrameDrawer
              rate={rate}
              presetSection={presetSection}
              onAddToQuotation={(data) => {
                saveCurrentFrame(data);
                router.push("/quotation");
              }}
              onLiveChange={setLiveFrameData}
            />
          )}

          {activeDrawTab === "single" && (
            <div className="grid gap-6 lg:grid-cols-[1.25fr_0.95fr]">
              <div className="flex flex-col gap-4">
                <div className="rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] p-4">
                  <h2 className="mb-3 text-sm font-bold text-[#4a2c18]">Single Wood Dimensions</h2>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
                      <span>Length (Feet)</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step={0.5}
                        value={singleFt}
                        onChange={(e) => setSingleFt(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="min-h-[42px] rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-bold text-[#241911] sm:text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
                      <span>Inches</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0}
                        max={11.9}
                        step={0.5}
                        value={singleIn}
                        onChange={(e) => setSingleIn(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="min-h-[42px] rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-bold text-[#241911] sm:text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
                      <span>Width (in)</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0.5}
                        step={0.25}
                        value={singleW}
                        onChange={(e) => setSingleW(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                        className="min-h-[42px] rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-bold text-[#241911] sm:text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
                      <span>Breadth (in)</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min={0.5}
                        step={0.25}
                        value={singleB}
                        onChange={(e) => setSingleB(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                        className="min-h-[42px] rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-bold text-[#241911] sm:text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
                      <span>Quantity</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        step={1}
                        value={singleQty}
                        onChange={(e) => setSingleQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                        className="min-h-[42px] rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 text-base font-bold text-[#241911] sm:text-sm"
                      />
                    </label>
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
                    router.push("/quotation");
                  }}
                  className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a64b1e] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#883b15] sm:w-fit"
                >
                  <Plus className="h-4 w-4" />
                  Add to Quotation
                </button>
              </div>

              <div className="flex flex-col gap-4 rounded-2xl border border-[#e3d5c3] bg-[#fcfaf7] p-5">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between border-b border-dashed border-[#e3d5c3] pb-1.5">
                    <span className="text-[#655344]">Length</span>
                    <strong>
                      {singleLen.normFt} ft {singleLen.normIn} in
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#655344]">Section</span>
                    <strong>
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
    </div>
  );
}
