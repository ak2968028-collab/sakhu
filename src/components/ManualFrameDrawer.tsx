"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Copy,
  Eraser,
  Pencil,
  Plus,
  Trash2,
  Undo2,
  X,
} from "lucide-react";
import { COMMON_WOOD_SECTIONS } from "@/data/shop";
import { calculateTimberPrice, formatINR, sumFtIn } from "@/lib/timber";

export interface DrawnWoodBar {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  ft: number;
  inch: number;
  label?: string;
}

export interface LiveFrameData {
  title: string;
  sizeSummary: string;
  sectionLabel: string;
  qty: number;
  unitPrice: number;
  totalPrice: number;
  bars: DrawnWoodBar[];
  hasValidLength: boolean;
}

interface Point {
  x: number;
  y: number;
}

const SVG_W = 440;
const SVG_H = 300;
const GRID = 20;

function snapToGrid(v: number, max: number): number {
  const snapped = Math.round(v / GRID) * GRID;
  return Math.max(GRID, Math.min(max - GRID, snapped));
}

function getOrientationLabel(bar: DrawnWoodBar): string {
  if (bar.label) return bar.label;
  const dx = Math.abs(bar.x2 - bar.x1);
  const dy = Math.abs(bar.y2 - bar.y1);
  if (dx > dy * 2) return "Horizontal";
  if (dy > dx * 2) return "Vertical";
  return "Angled";
}

function snapEndpoint(start: Point, current: Point, straightLock: boolean): Point {
  let x = snapToGrid(current.x, SVG_W);
  let y = snapToGrid(current.y, SVG_H);

  if (straightLock) {
    const dx = Math.abs(x - start.x);
    const dy = Math.abs(y - start.y);
    if (dx >= dy) {
      y = start.y;
    } else {
      x = start.x;
    }
  }
  return { x, y };
}

type FrameTemplate = "blank" | "u-door" | "door-box" | "window-1" | "window-2";

const TEMPLATE_META: Record<
  FrameTemplate,
  { label: string; w: number; b: number; bars: Omit<DrawnWoodBar, "id">[] }
> = {
  blank: { label: "Blank", w: 5, b: 3, bars: [] },
  "u-door": {
    label: "U-Door",
    w: 5,
    b: 3,
    bars: [
      { x1: 120, y1: 50, x2: 120, y2: 260, ft: 7, inch: 0, label: "Left Side" },
      { x1: 320, y1: 50, x2: 320, y2: 260, ft: 7, inch: 0, label: "Right Side" },
      { x1: 120, y1: 50, x2: 320, y2: 50, ft: 3, inch: 6, label: "Top Head" },
    ],
  },
  "door-box": {
    label: "Full Box",
    w: 5,
    b: 3,
    bars: [
      { x1: 120, y1: 50, x2: 120, y2: 250, ft: 7, inch: 0, label: "Left Side" },
      { x1: 320, y1: 50, x2: 320, y2: 250, ft: 7, inch: 0, label: "Right Side" },
      { x1: 120, y1: 50, x2: 320, y2: 50, ft: 3, inch: 6, label: "Top Head" },
      { x1: 120, y1: 250, x2: 320, y2: 250, ft: 3, inch: 6, label: "Bottom" },
    ],
  },
  "window-1": {
    label: "Window 1-Bar",
    w: 4,
    b: 3,
    bars: [
      { x1: 100, y1: 50, x2: 100, y2: 250, ft: 4, inch: 0, label: "Left Side" },
      { x1: 340, y1: 50, x2: 340, y2: 250, ft: 4, inch: 0, label: "Right Side" },
      { x1: 100, y1: 50, x2: 340, y2: 50, ft: 4, inch: 0, label: "Top" },
      { x1: 100, y1: 250, x2: 340, y2: 250, ft: 4, inch: 0, label: "Bottom" },
      { x1: 220, y1: 50, x2: 220, y2: 250, ft: 4, inch: 0, label: "Center Bar" },
    ],
  },
  "window-2": {
    label: "Window 2-Bar",
    w: 4,
    b: 3,
    bars: [
      { x1: 80, y1: 50, x2: 80, y2: 250, ft: 4, inch: 0, label: "Left Side" },
      { x1: 360, y1: 50, x2: 360, y2: 250, ft: 4, inch: 0, label: "Right Side" },
      { x1: 80, y1: 50, x2: 360, y2: 50, ft: 5, inch: 0, label: "Top" },
      { x1: 80, y1: 250, x2: 360, y2: 250, ft: 5, inch: 0, label: "Bottom" },
      { x1: 173, y1: 50, x2: 173, y2: 250, ft: 4, inch: 0, label: "Bar 1" },
      { x1: 267, y1: 50, x2: 267, y2: 250, ft: 4, inch: 0, label: "Bar 2" },
    ],
  },
};

export function ManualFrameDrawer({
  rate,
  presetSection,
  onAddToQuotation,
  onLiveChange,
}: {
  rate: number;
  presetSection?: { widthIn: number; breadthIn: number; nonce: number } | null;
  onAddToQuotation: (data: LiveFrameData) => void;
  onLiveChange: (data: LiveFrameData, userInteracted: boolean) => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const ftInputRef = useRef<HTMLInputElement | null>(null);

  const [bars, setBars] = useState<DrawnWoodBar[]>(() =>
    TEMPLATE_META["u-door"].bars.map((b, i) => ({ ...b, id: `init-${i}` }))
  );
  const [freehandMode, setFreehandMode] = useState(false);
  const [straightLock] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);

  const [dragStart, setDragStart] = useState<Point | null>(null);
  const [dragCurrent, setDragCurrent] = useState<Point | null>(null);
  const [tapStart, setTapStart] = useState<Point | null>(null);

  const [promptBarId, setPromptBarId] = useState<string | null>(null);
  const [draftFt, setDraftFt] = useState<string>("");
  const [draftIn, setDraftIn] = useState<string>("");

  const [widthIn, setWidthIn] = useState(5);
  const [breadthIn, setBreadthIn] = useState(3);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (presetSection) {
      setWidthIn(presetSection.widthIn);
      setBreadthIn(presetSection.breadthIn);
    }
  }, [presetSection]);

  const selectedSectionKey =
    COMMON_WOOD_SECTIONS.find((s) => s.widthIn === widthIn && s.breadthIn === breadthIn)?.label ??
    "custom";

  const promptBarIndex = bars.findIndex((b) => b.id === promptBarId);
  const promptBar = promptBarIndex >= 0 ? bars[promptBarIndex] : null;
  const previousSizedBar =
    promptBarIndex > 0
      ? [...bars.slice(0, promptBarIndex)].reverse().find((b) => b.ft > 0 || b.inch > 0)
      : null;

  useEffect(() => {
    if (promptBarId) {
      setTimeout(() => ftInputRef.current?.focus(), 40);
    }
  }, [promptBarId]);

  const totalLen = sumFtIn(bars.map((b) => ({ ft: b.ft, inch: b.inch })));
  const calc = calculateTimberPrice(totalLen.decimalFt, widthIn, breadthIn, rate, qty);

  useEffect(() => {
    const title =
      bars.length === 3
        ? "Wooden Door (U-Type)"
        : bars.length >= 4
        ? `Window / Frame (${bars.length} pcs)`
        : bars.length > 0
        ? `Wood Frame (${bars.length} pcs)`
        : "Wood Frame";

    onLiveChange(
      {
        title,
        sizeSummary: `${totalLen.normFt}'-${totalLen.normIn}" Total (${bars.length} pcs)`,
        sectionLabel: `${widthIn}" × ${breadthIn}"`,
        qty,
        unitPrice: Math.round(calc.priceOne * 100) / 100,
        totalPrice: calc.priceTotal,
        bars: bars.map((b) => ({ ...b })),
        hasValidLength: bars.length > 0 && totalLen.decimalFt > 0,
      },
      userInteracted
    );
  }, [
    bars,
    widthIn,
    breadthIn,
    qty,
    rate,
    totalLen.normFt,
    totalLen.normIn,
    totalLen.decimalFt,
    calc.priceOne,
    calc.priceTotal,
    userInteracted,
    onLiveChange,
  ]);

  const openSizePrompt = (bar: DrawnWoodBar) => {
    setPromptBarId(bar.id);
    setDraftFt(bar.ft > 0 ? String(bar.ft) : "");
    setDraftIn(bar.inch > 0 ? String(bar.inch) : "");
  };

  const commitDraftToPromptBar = (): DrawnWoodBar[] => {
    if (!promptBarId) return bars;
    const ftVal = Math.max(0, parseFloat(draftFt) || 0);
    const inVal = Math.min(11.9, Math.max(0, parseFloat(draftIn) || 0));
    setUserInteracted(true);
    const next = bars.map((b) => (b.id === promptBarId ? { ...b, ft: ftVal, inch: inVal } : b));
    setBars(next);
    return next;
  };

  const savePromptSize = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    commitDraftToPromptBar();
    setPromptBarId(null);
  };

  const saveAndNextBar = () => {
    const nextBars = commitDraftToPromptBar();
    const nextIndex = promptBarIndex + 1;
    if (nextIndex < nextBars.length) {
      openSizePrompt(nextBars[nextIndex]);
    } else {
      setPromptBarId(null);
    }
  };

  const applyQuickPreset = (ft: number, inch: number) => {
    if (!promptBarId) return;
    setUserInteracted(true);
    setBars((prev) => prev.map((b) => (b.id === promptBarId ? { ...b, ft, inch } : b)));
    setPromptBarId(null);
  };

  const deletePromptBar = () => {
    if (!promptBarId) return;
    setUserInteracted(true);
    setBars((prev) => prev.filter((b) => b.id !== promptBarId));
    setPromptBarId(null);
  };

  // 1-Tap Quick Add Wood Piece (Zero Finger-Aiming Needed!)
  const quickAddBar = (kind: "vertical" | "horizontal" | "divider") => {
    setUserInteracted(true);
    const id = `bar-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
    const vertXs = [100, 340, 220, 160, 280];
    const horizYs = [50, 250, 150, 100, 200];

    const vertCount = bars.filter((b) => Math.abs(b.x2 - b.x1) < 20).length;
    const horizCount = bars.filter((b) => Math.abs(b.y2 - b.y1) < 20).length;

    let newBar: DrawnWoodBar;
    if (kind === "vertical") {
      const x = vertXs[vertCount % vertXs.length];
      newBar = { id, x1: x, y1: 50, x2: x, y2: 250, ft: 0, inch: 0, label: `Vertical #${vertCount + 1}` };
    } else if (kind === "horizontal") {
      const y = horizYs[horizCount % horizYs.length];
      newBar = { id, x1: 100, y1: y, x2: 340, y2: y, ft: 0, inch: 0, label: `Horizontal #${horizCount + 1}` };
    } else {
      const x = vertCount % 2 === 0 ? 220 : 170;
      newBar = { id, x1: x, y1: 50, x2: x, y2: 250, ft: 0, inch: 0, label: "Center Bar" };
    }

    setBars((prev) => [...prev, newBar]);
    openSizePrompt(newBar);
  };

  const loadTemplate = (type: FrameTemplate) => {
    setTapStart(null);
    setDragStart(null);
    setDragCurrent(null);
    setUserInteracted(true);
    const tpl = TEMPLATE_META[type];
    const nextBars = tpl.bars.map((b, i) => ({
      ...b,
      id: `${type}-${Date.now()}-${i}`,
    }));
    setBars(nextBars);
    if (type !== "blank") {
      setWidthIn(tpl.w);
      setBreadthIn(tpl.b);
      if (nextBars.length > 0) {
        openSizePrompt(nextBars[0]);
      }
    } else {
      setPromptBarId(null);
    }
  };

  const getSvgPoint = (clientX: number, clientY: number): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * SVG_W;
    const y = ((clientY - rect.top) / rect.height) * SVG_H;
    return {
      x: snapToGrid(x, SVG_W),
      y: snapToGrid(y, SVG_H),
    };
  };

  const commitFreehandBar = (p1: Point, p2: Point) => {
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    if (dist < GRID) return;
    const newId = `bar-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newBar: DrawnWoodBar = {
      id: newId,
      x1: p1.x,
      y1: p1.y,
      x2: p2.x,
      y2: p2.y,
      ft: 0,
      inch: 0,
    };
    setUserInteracted(true);
    setBars((prev) => [...prev, newBar]);
    openSizePrompt(newBar);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!freehandMode || promptBarId) return;
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (tapStart) {
      const endPt = snapEndpoint(tapStart, pt, straightLock);
      commitFreehandBar(tapStart, endPt);
      setTapStart(null);
      setDragStart(null);
      setDragCurrent(null);
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragStart(pt);
    setDragCurrent(pt);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!freehandMode || promptBarId) return;
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (dragStart) {
      setDragCurrent(snapEndpoint(dragStart, pt, straightLock));
    } else if (tapStart) {
      setDragCurrent(snapEndpoint(tapStart, pt, straightLock));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!freehandMode || !dragStart) return;
    const rawPt = getSvgPoint(e.clientX, e.clientY);
    const endPt = snapEndpoint(dragStart, rawPt, straightLock);
    const dist = Math.hypot(endPt.x - dragStart.x, endPt.y - dragStart.y);

    if (dist >= GRID) {
      commitFreehandBar(dragStart, endPt);
      setDragStart(null);
      setDragCurrent(null);
    } else {
      setTapStart(dragStart);
      setDragStart(null);
      setDragCurrent(dragStart);
    }
  };

  const activePreviewStart = dragStart || tapStart;

  return (
    <div className="grid gap-5 lg:grid-cols-[1.15fr_0.95fr] lg:gap-6">
      {/* Left: Easy 1-Tap Frame Builder + Optional Freehand Draw */}
      <div className="flex flex-col gap-3">
        {/* Step 1: 1-Tap Frame Shape Presets */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#4a2c18]">
            <span>1. Pick Ready Shape (or Tap + Add Bar Below)</span>
            {bars.length > 0 && (
              <button
                type="button"
                onClick={() => openSizePrompt(bars[0])}
                className="cursor-pointer text-[11px] font-bold text-[#a64b1e] underline"
              >
                Edit All Sizes
              </button>
            )}
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {(["u-door", "door-box", "window-1", "window-2", "blank"] as FrameTemplate[]).map(
              (tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => loadTemplate(tpl)}
                  className="min-h-[40px] cursor-pointer rounded-xl border border-[#e3d5c3] bg-[#faf6f0] px-1.5 py-1.5 text-center text-[11px] font-bold text-[#4a2c18] transition hover:border-[#a64b1e] hover:bg-[#fff5eb] active:scale-95"
                >
                  {TEMPLATE_META[tpl].label}
                </button>
              )
            )}
          </div>
        </div>

        {/* Visual Frame Canvas */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#d7c5ae] bg-[#fffdf9] shadow-inner">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className={`block w-full select-none ${
              freehandMode ? "cursor-crosshair touch-none" : "cursor-pointer"
            }`}
            aria-label="Wood frame visual builder"
          >
            <defs>
              <pattern id="wood-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
                <circle cx={GRID} cy={GRID} r="1.4" fill="#d3c2ac" />
              </pattern>
            </defs>
            <rect width={SVG_W} height={SVG_H} fill="url(#wood-grid)" />

            {bars.length === 0 && !activePreviewStart && (
              <text
                x={SVG_W / 2}
                y={SVG_H / 2}
                textAnchor="middle"
                fontSize="14.5"
                fontWeight="700"
                fill="#8c7863"
              >
                {freehandMode
                  ? "Drag finger or tap 2 points to draw a line"
                  : "Tap a shape above or '+ Vertical / Horizontal' below"}
              </text>
            )}

            {bars.map((bar, idx) => {
              const isSelected = promptBarId === bar.id;
              const mx = (bar.x1 + bar.x2) / 2;
              const my = (bar.y1 + bar.y2) / 2;
              const hasSize = bar.ft > 0 || bar.inch > 0;
              const label = hasSize
                ? `#${idx + 1}: ${bar.ft}' ${bar.inch}"`
                : `#${idx + 1}: tap size`;

              return (
                <g
                  key={bar.id}
                  onPointerDown={(e) => {
                    if (!freehandMode) e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    openSizePrompt(bar);
                  }}
                  className="cursor-pointer"
                >
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke="transparent"
                    strokeWidth="34"
                    strokeLinecap="round"
                  />
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke={isSelected ? "#a64b1e" : "#4a2c18"}
                    strokeWidth="18"
                    strokeLinecap="round"
                  />
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke={isSelected ? "#efb982" : "#d9a875"}
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <rect
                    x={mx - 42}
                    y={my - 13}
                    width="84"
                    height="26"
                    rx="7"
                    fill={hasSize ? "#241911" : "#a64b1e"}
                    opacity="0.96"
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {activePreviewStart && dragCurrent && (
              <g>
                <line
                  x1={activePreviewStart.x}
                  y1={activePreviewStart.y}
                  x2={dragCurrent.x}
                  y2={dragCurrent.y}
                  stroke="#a64b1e"
                  strokeWidth="14"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                <circle
                  cx={activePreviewStart.x}
                  cy={activePreviewStart.y}
                  r="8"
                  fill="#a64b1e"
                />
              </g>
            )}
          </svg>

          {/* GUIDED IMMEDIATE SIZE PROMPT OVERLAY */}
          {promptBar && (
            <div className="absolute inset-0 z-20 grid place-items-center bg-[#241911]/60 p-3 backdrop-blur-[2px]">
              <form
                onSubmit={savePromptSize}
                className="w-full max-w-[350px] rounded-2xl border border-[#e3d5c3] bg-white p-4 shadow-2xl"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-[#4a2c18]">
                      Piece #{promptBarIndex + 1} of {bars.length}
                    </div>
                    <div className="text-[11px] font-semibold text-[#655344]">
                      {getOrientationLabel(promptBar)} wood bar
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPromptBarId(null)}
                    aria-label="Close size prompt"
                    className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-[#f3eadc] text-[#4a2c18]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Copy Previous / Opposite Side Shortcut */}
                {previousSizedBar && (
                  <button
                    type="button"
                    onClick={() => applyQuickPreset(previousSizedBar.ft, previousSizedBar.inch)}
                    className="mb-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#d7b590] bg-[#fff7ed] px-3 py-2 text-xs font-bold text-[#a64b1e] hover:bg-[#fdebd6]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Same as Piece #{bars.indexOf(previousSizedBar) + 1} ({previousSizedBar.ft}&apos;{" "}
                    {previousSizedBar.inch}&quot;)
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex flex-col gap-1 text-xs font-bold text-[#655344]">
                    <span>Feet</span>
                    <input
                      ref={ftInputRef}
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={0.5}
                      placeholder="e.g. 7"
                      value={draftFt}
                      onChange={(e) => setDraftFt(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border-2 border-[#d7c5ae] px-3 py-2 text-base font-extrabold text-[#241911] focus:border-[#a64b1e] focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-bold text-[#655344]">
                    <span>Inches</span>
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      max={11.9}
                      step={0.5}
                      placeholder="0"
                      value={draftIn}
                      onChange={(e) => setDraftIn(e.target.value)}
                      className="min-h-[44px] w-full rounded-xl border-2 border-[#d7c5ae] px-3 py-2 text-base font-extrabold text-[#241911] focus:border-[#a64b1e] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {[
                    { label: "7'", f: 7, i: 0 },
                    { label: "6' 6\"", f: 6, i: 6 },
                    { label: "5'", f: 5, i: 0 },
                    { label: "4'", f: 4, i: 0 },
                    { label: "3' 6\"", f: 3, i: 6 },
                    { label: "3'", f: 3, i: 0 },
                  ].map((q) => (
                    <button
                      key={q.label}
                      type="button"
                      onClick={() => applyQuickPreset(q.f, q.i)}
                      className="cursor-pointer rounded-full border border-[#e3d5c3] bg-[#faf6f0] px-2.5 py-1 text-xs font-bold text-[#4a2c18] hover:border-[#a64b1e]"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3.5 flex gap-2">
                  <button
                    type="button"
                    onClick={deletePromptBar}
                    aria-label="Delete this bar"
                    className="grid h-[42px] w-[42px] shrink-0 cursor-pointer place-items-center rounded-xl border border-red-200 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  <button
                    type="submit"
                    className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#4a2c18] bg-white px-3 py-2 text-xs font-bold text-[#4a2c18] hover:bg-[#f3eadc]"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Done
                  </button>
                  {promptBarIndex + 1 < bars.length && (
                    <button
                      type="button"
                      onClick={saveAndNextBar}
                      className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#a64b1e] px-3 py-2 text-xs font-bold text-white hover:bg-[#883b15]"
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}
        </div>

        {/* 1-Tap Add Wood Bar Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => quickAddBar("vertical")}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#4a2c18] px-2.5 py-2 text-xs font-bold text-white active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Vertical
          </button>
          <button
            type="button"
            onClick={() => quickAddBar("horizontal")}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#4a2c18] px-2.5 py-2 text-xs font-bold text-white active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Horizontal
          </button>
          <button
            type="button"
            onClick={() => quickAddBar("divider")}
            className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1 rounded-xl border border-[#4a2c18] bg-white px-2.5 py-2 text-xs font-bold text-[#4a2c18] active:scale-95"
          >
            <Plus className="h-3.5 w-3.5" />
            Center Bar
          </button>
        </div>

        {/* Tap any piece chip to edit size */}
        {bars.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {bars.map((bar, idx) => (
              <button
                key={`chip-${bar.id}`}
                type="button"
                onClick={() => openSizePrompt(bar)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#decbb3] bg-[#faf6f0] px-2.5 py-1 text-xs font-bold text-[#4a2c18] hover:border-[#a64b1e]"
              >
                #{idx + 1}: {bar.ft}&apos; {bar.inch}&quot;
              </button>
            ))}
          </div>
        )}

        {/* Undo / Clear / Optional Freehand Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setTapStart(null);
              setFreehandMode((v) => !v);
            }}
            className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
              freehandMode
                ? "border-[#a64b1e] bg-[#fff5eb] text-[#a64b1e]"
                : "border-[#e3d5c3] bg-white text-[#655344]"
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            {freehandMode ? "Freehand Draw: ON" : "Freehand Draw: OFF"}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTapStart(null);
                setPromptBarId(null);
                setUserInteracted(true);
                setBars((prev) => prev.slice(0, -1));
              }}
              disabled={bars.length === 0}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => loadTemplate("blank")}
              disabled={bars.length === 0}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-40"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Right: Common Wood Size + Live Total + Save to Quotation */}
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] p-3.5 sm:p-4">
          <div className="mb-2.5">
            <h3 className="text-sm font-bold text-[#4a2c18]">2. Common Wood Size (This Frame)</h3>
            <p className="text-[11px] text-[#655344]">
              Choose a common wood section for this frame or enter custom width × breadth.
            </p>
          </div>

          <div className="relative mb-3">
            <select
              value={selectedSectionKey}
              onChange={(e) => {
                const match = COMMON_WOOD_SECTIONS.find((s) => s.label === e.target.value);
                if (match) {
                  setUserInteracted(true);
                  setWidthIn(match.widthIn);
                  setBreadthIn(match.breadthIn);
                }
              }}
              aria-label="Common Wood Size Preset"
              className="min-h-[42px] w-full appearance-none rounded-lg border border-[#d7c5ae] bg-white px-3 py-2 pr-9 text-base font-bold text-[#241911] focus:border-[#a64b1e] focus:outline-none sm:text-xs"
            >
              {COMMON_WOOD_SECTIONS.map((s) => (
                <option key={s.label} value={s.label}>
                  {s.label}
                </option>
              ))}
              {selectedSectionKey === "custom" && (
                <option value="custom">
                  Custom ({widthIn}&quot; × {breadthIn}&quot;)
                </option>
              )}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#655344]" />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Width (in)</span>
              <input
                type="number"
                inputMode="decimal"
                min={0.5}
                step={0.25}
                value={widthIn}
                onChange={(e) => {
                  setUserInteracted(true);
                  setWidthIn(Math.max(0.5, parseFloat(e.target.value) || 0.5));
                }}
                className="min-h-[42px] w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-base font-bold text-[#241911] sm:text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Breadth (in)</span>
              <input
                type="number"
                inputMode="decimal"
                min={0.5}
                step={0.25}
                value={breadthIn}
                onChange={(e) => {
                  setUserInteracted(true);
                  setBreadthIn(Math.max(0.5, parseFloat(e.target.value) || 0.5));
                }}
                className="min-h-[42px] w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-base font-bold text-[#241911] sm:text-sm"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Quantity</span>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={qty}
                onChange={(e) => {
                  setUserInteracted(true);
                  setQty(Math.max(1, parseInt(e.target.value, 10) || 1));
                }}
                className="min-h-[42px] w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-base font-bold text-[#241911] sm:text-sm"
              />
            </label>
          </div>
        </div>

        {/* Summary & Real-time Price */}
        <div className="rounded-xl border border-[#e3d5c3] bg-white p-3.5 sm:p-4">
          <div className="mb-3 space-y-1.5 text-sm">
            <div className="flex justify-between border-b border-dashed border-[#e3d5c3] pb-1.5">
              <span className="text-[#655344]">Total Length</span>
              <strong className="text-[#241911]">
                {totalLen.normFt} ft {totalLen.normIn} in ({totalLen.decimalFt.toFixed(2)} ft)
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[#655344]">Common Section</span>
              <strong className="text-[#241911]">
                {widthIn}&quot; × {breadthIn}&quot; ({bars.length} {bars.length === 1 ? "piece" : "pieces"})
              </strong>
            </div>
          </div>

          <div className="flex flex-col gap-3 rounded-xl bg-[#4a2c18] p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="block text-xs text-[#e4c4a2]">Estimated Frame Price</span>
              <strong className="text-2xl">₹{formatINR(calc.priceTotal)}</strong>
            </div>
            <button
              type="button"
              disabled={bars.length === 0 || totalLen.decimalFt <= 0}
              onClick={() => {
                onAddToQuotation({
                  title:
                    bars.length === 3
                      ? "Wooden Door (U-Type)"
                      : bars.length >= 4
                      ? `Window / Frame (${bars.length} pcs)`
                      : `Wood Frame (${bars.length} pcs)`,
                  sizeSummary: `${totalLen.normFt}'-${totalLen.normIn}" Total (${bars.length} pcs)`,
                  sectionLabel: `${widthIn}" × ${breadthIn}"`,
                  qty,
                  unitPrice: Math.round(calc.priceOne * 100) / 100,
                  totalPrice: calc.priceTotal,
                  bars: bars.map((b) => ({ ...b })),
                  hasValidLength: true,
                });
              }}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#a64b1e] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#883b15] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
            >
              <Plus className="h-4 w-4" />
              Save to Quotation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
