"use client";

import { useRef, useState } from "react";
import { Eraser, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { calculateTimberPrice, formatINR, sumFtIn } from "@/lib/timber";

export interface DrawnWoodBar {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  ft: number;
  inch: number;
}

interface Point {
  x: number;
  y: number;
}

const SVG_W = 440;
const SVG_H = 340;
const GRID = 20;

function snapToGrid(v: number, max: number): number {
  const snapped = Math.round(v / GRID) * GRID;
  return Math.max(GRID, Math.min(max - GRID, snapped));
}

function getOrientationLabel(bar: DrawnWoodBar): string {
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

export function ManualFrameDrawer({
  rate,
  onAddToEstimate,
}: {
  rate: number;
  onAddToEstimate: (item: {
    title: string;
    spec: string;
    sectionLabel: string;
    sizeSummary: string;
    qty: number;
    cft: number;
    price: number;
    bars: DrawnWoodBar[];
  }) => void;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [bars, setBars] = useState<DrawnWoodBar[]>([
    // Default starter U-shape so customer sees how it works, with clear button to draw blank
    { id: "bar-1", x1: 120, y1: 60, x2: 120, y2: 280, ft: 7, inch: 0 },
    { id: "bar-2", x1: 320, y1: 60, x2: 320, y2: 280, ft: 7, inch: 0 },
    { id: "bar-3", x1: 120, y1: 60, x2: 320, y2: 60, ft: 3, inch: 6 },
  ]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [straightLock, setStraightLock] = useState(true);

  // Drawing interaction state: supports both drag-to-draw and two-tap draw
  const [dragStart, setDragStart] = useState<Point | null>(null);
  const [dragCurrent, setDragCurrent] = useState<Point | null>(null);
  const [tapStart, setTapStart] = useState<Point | null>(null);

  // Common Width & Breadth + Quantity
  const [widthIn, setWidthIn] = useState(5);
  const [breadthIn, setBreadthIn] = useState(3);
  const [qty, setQty] = useState(1);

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

  const commitBar = (p1: Point, p2: Point) => {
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
    setBars((prev) => [...prev, newBar]);
    setSelectedId(newId);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (tapStart) {
      // Second tap completes bar
      const endPt = snapEndpoint(tapStart, pt, straightLock);
      commitBar(tapStart, endPt);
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
    const pt = getSvgPoint(e.clientX, e.clientY);
    if (dragStart) {
      setDragCurrent(snapEndpoint(dragStart, pt, straightLock));
    } else if (tapStart) {
      setDragCurrent(snapEndpoint(tapStart, pt, straightLock));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragStart) return;
    const rawPt = getSvgPoint(e.clientX, e.clientY);
    const endPt = snapEndpoint(dragStart, rawPt, straightLock);
    const dist = Math.hypot(endPt.x - dragStart.x, endPt.y - dragStart.y);

    if (dist >= GRID) {
      commitBar(dragStart, endPt);
      setDragStart(null);
      setDragCurrent(null);
    } else {
      // Short click/tap starts two-tap mode
      setTapStart(dragStart);
      setDragStart(null);
      setDragCurrent(dragStart);
    }
  };

  const updateBarSize = (id: string, field: "ft" | "inch", val: number) => {
    const safeVal = Math.max(0, val);
    setBars((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              [field]: field === "inch" ? Math.min(11.9, safeVal) : safeVal,
            }
          : b
      )
    );
  };

  const removeBar = (id: string) => {
    setBars((prev) => prev.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const loadTemplate = (type: "blank" | "u-door" | "window") => {
    setTapStart(null);
    setDragStart(null);
    setDragCurrent(null);
    setSelectedId(null);
    if (type === "blank") {
      setBars([]);
    } else if (type === "u-door") {
      setBars([
        { id: "d-1", x1: 120, y1: 60, x2: 120, y2: 280, ft: 7, inch: 0 },
        { id: "d-2", x1: 320, y1: 60, x2: 320, y2: 280, ft: 7, inch: 0 },
        { id: "d-3", x1: 120, y1: 60, x2: 320, y2: 60, ft: 3, inch: 6 },
      ]);
      setWidthIn(5);
      setBreadthIn(3);
    } else if (type === "window") {
      setBars([
        { id: "w-1", x1: 100, y1: 60, x2: 100, y2: 260, ft: 4, inch: 0 },
        { id: "w-2", x1: 340, y1: 60, x2: 340, y2: 260, ft: 4, inch: 0 },
        { id: "w-3", x1: 100, y1: 60, x2: 340, y2: 60, ft: 4, inch: 0 },
        { id: "w-4", x1: 100, y1: 260, x2: 340, y2: 260, ft: 4, inch: 0 },
        { id: "w-5", x1: 220, y1: 60, x2: 220, y2: 260, ft: 4, inch: 0 },
      ]);
      setWidthIn(4);
      setBreadthIn(3);
    }
  };

  const totalLen = sumFtIn(bars.map((b) => ({ ft: b.ft, inch: b.inch })));
  const calc = calculateTimberPrice(totalLen.decimalFt, widthIn, breadthIn, rate, qty);
  const missingSizeCount = bars.filter((b) => b.ft === 0 && b.inch === 0).length;

  const activePreviewStart = dragStart || tapStart;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.95fr]">
      {/* Left: Drawing Canvas */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#4a2c18]">
            <Pencil className="h-4 w-4 text-[#a64b1e]" />
            Draw Your Frame (Drag or Tap Two Points)
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => loadTemplate("blank")}
              className="cursor-pointer rounded-full border border-[#e3d5c3] bg-white px-2.5 py-1 text-xs font-semibold text-[#4a2c18] hover:border-[#a64b1e]"
            >
              Blank Canvas
            </button>
            <button
              type="button"
              onClick={() => loadTemplate("u-door")}
              className="cursor-pointer rounded-full border border-[#e3d5c3] bg-white px-2.5 py-1 text-xs font-semibold text-[#4a2c18] hover:border-[#a64b1e]"
            >
              U-Door
            </button>
            <button
              type="button"
              onClick={() => loadTemplate("window")}
              className="cursor-pointer rounded-full border border-[#e3d5c3] bg-white px-2.5 py-1 text-xs font-semibold text-[#4a2c18] hover:border-[#a64b1e]"
            >
              Window
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border-2 border-[#d7c5ae] bg-[#fffdf9] shadow-inner">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="block w-full cursor-crosshair touch-none select-none"
            aria-label="Manual wood frame drawing board"
          >
            {/* Subtle Grid Dots */}
            <defs>
              <pattern id="wood-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
                <circle cx={GRID} cy={GRID} r="1.2" fill="#d9cbb8" />
              </pattern>
            </defs>
            <rect width={SVG_W} height={SVG_H} fill="url(#wood-grid)" />

            {/* Empty Hint */}
            {bars.length === 0 && !activePreviewStart && (
              <text
                x={SVG_W / 2}
                y={SVG_H / 2}
                textAnchor="middle"
                fontSize="14"
                fontWeight="600"
                fill="#8c7863"
              >
                Click &amp; drag (or tap 2 points) to draw each wood piece
              </text>
            )}

            {/* Drawn Wood Bars */}
            {bars.map((bar, idx) => {
              const isSelected = selectedId === bar.id;
              const mx = (bar.x1 + bar.x2) / 2;
              const my = (bar.y1 + bar.y2) / 2;
              const hasSize = bar.ft > 0 || bar.inch > 0;
              const label = hasSize
                ? `#${idx + 1}: ${bar.ft}' ${bar.inch}"`
                : `#${idx + 1}: size?`;

              return (
                <g
                  key={bar.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(bar.id);
                  }}
                  className="cursor-pointer"
                >
                  {/* Outer wood stroke */}
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke={isSelected ? "#a64b1e" : "#4a2c18"}
                    strokeWidth="16"
                    strokeLinecap="round"
                  />
                  {/* Inner sakhu wood tone */}
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke={isSelected ? "#efb982" : "#d9a875"}
                    strokeWidth="11"
                    strokeLinecap="round"
                  />
                  {/* Label Pill */}
                  <rect
                    x={mx - 34}
                    y={my - 11}
                    width="68"
                    height="22"
                    rx="6"
                    fill={hasSize ? "#241911" : "#a64b1e"}
                    opacity="0.92"
                  />
                  <text
                    x={mx}
                    y={my + 4}
                    textAnchor="middle"
                    fontSize="10.5"
                    fontWeight="700"
                    fill="#ffffff"
                  >
                    {label}
                  </text>
                </g>
              );
            })}

            {/* Live Drawing Preview */}
            {activePreviewStart && dragCurrent && (
              <g>
                <line
                  x1={activePreviewStart.x}
                  y1={activePreviewStart.y}
                  x2={dragCurrent.x}
                  y2={dragCurrent.y}
                  stroke="#a64b1e"
                  strokeWidth="12"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  opacity="0.75"
                />
                <circle
                  cx={activePreviewStart.x}
                  cy={activePreviewStart.y}
                  r="6"
                  fill="#a64b1e"
                />
              </g>
            )}
          </svg>
        </div>

        {/* Drawing Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#655344]">
            <input
              type="checkbox"
              checked={straightLock}
              onChange={(e) => setStraightLock(e.target.checked)}
              className="accent-[#a64b1e]"
            />
            Snap Straight (Horizontal / Vertical)
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setTapStart(null);
                setBars((prev) => prev.slice(0, -1));
              }}
              disabled={bars.length === 0}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-40"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => loadTemplate("blank")}
              disabled={bars.length === 0}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[#e3d5c3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4a2c18] hover:bg-[#f3eadc] disabled:opacity-40"
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Right: Ask Size for Whatever Was Drawn + Price */}
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] p-4">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#4a2c18]">
              Drawn Wood Pieces ({bars.length})
            </h3>
            {missingSizeCount > 0 && (
              <span className="rounded-full bg-[#a64b1e]/15 px-2.5 py-0.5 text-xs font-bold text-[#a64b1e]">
                Enter size for {missingSizeCount} {missingSizeCount === 1 ? "piece" : "pieces"}
              </span>
            )}
          </div>

          {bars.length === 0 ? (
            <p className="py-4 text-center text-xs text-[#655344]">
              Draw bars on the left canvas — each drawn wood piece will appear here so you can enter its Feet &amp; Inches.
            </p>
          ) : (
            <div className="max-h-[240px] space-y-2 overflow-y-auto pr-1">
              {bars.map((bar, idx) => {
                const isSelected = selectedId === bar.id;
                const needsSize = bar.ft === 0 && bar.inch === 0;
                return (
                  <div
                    key={bar.id}
                    onMouseEnter={() => setSelectedId(bar.id)}
                    className={`grid grid-cols-[1.1fr_0.9fr_0.9fr_auto] items-center gap-2 rounded-lg border p-2 transition ${
                      isSelected
                        ? "border-[#a64b1e] bg-white shadow-sm"
                        : needsSize
                        ? "border-[#e0a87e] bg-[#fff8f1]"
                        : "border-[#e3d5c3] bg-white"
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-[#4a2c18]">
                        Piece #{idx + 1}
                      </div>
                      <div className="text-[11px] text-[#655344]">
                        {getOrientationLabel(bar)}
                      </div>
                    </div>

                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-[#655344]">
                      <span>Feet</span>
                      <input
                        type="number"
                        min={0}
                        step={0.5}
                        value={bar.ft === 0 ? "" : bar.ft}
                        placeholder="0"
                        onFocus={() => setSelectedId(bar.id)}
                        onChange={(e) =>
                          updateBarSize(bar.id, "ft", parseFloat(e.target.value) || 0)
                        }
                        className="w-full rounded-md border border-[#d7c5ae] px-2 py-1 text-sm font-bold text-[#241911] focus:border-[#a64b1e] focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-0.5 text-[11px] font-semibold text-[#655344]">
                      <span>Inches</span>
                      <input
                        type="number"
                        min={0}
                        max={11.9}
                        step={0.5}
                        value={bar.inch === 0 ? "" : bar.inch}
                        placeholder="0"
                        onFocus={() => setSelectedId(bar.id)}
                        onChange={(e) =>
                          updateBarSize(bar.id, "inch", parseFloat(e.target.value) || 0)
                        }
                        className="w-full rounded-md border border-[#d7c5ae] px-2 py-1 text-sm font-bold text-[#241911] focus:border-[#a64b1e] focus:outline-none"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => removeBar(bar.id)}
                      aria-label={`Remove piece ${idx + 1}`}
                      className="mt-4 cursor-pointer rounded-md p-1.5 text-[#655344] hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Common Width x Breadth */}
        <div className="rounded-xl border border-[#e3d5c3] bg-[#fcfaf7] p-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#4a2c18]">Common Wood Size</h3>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: '5" × 3"', w: 5, b: 3 },
                { label: '4" × 3"', w: 4, b: 3 },
                { label: '6" × 3"', w: 6, b: 3 },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setWidthIn(s.w);
                    setBreadthIn(s.b);
                  }}
                  className="cursor-pointer rounded-full border border-[#e3d5c3] bg-white px-2.5 py-0.5 text-xs font-semibold text-[#4a2c18] hover:border-[#a64b1e]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Width (in)</span>
              <input
                type="number"
                min={0.5}
                step={0.25}
                value={widthIn}
                onChange={(e) => setWidthIn(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                className="w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-sm font-bold text-[#241911]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Breadth (in)</span>
              <input
                type="number"
                min={0.5}
                step={0.25}
                value={breadthIn}
                onChange={(e) => setBreadthIn(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                className="w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-sm font-bold text-[#241911]"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#655344]">
              <span>Quantity</span>
              <input
                type="number"
                min={1}
                step={1}
                value={qty}
                onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))}
                className="w-full rounded-lg border border-[#d7c5ae] bg-white px-2.5 py-1.5 text-sm font-bold text-[#241911]"
              />
            </label>
          </div>
        </div>

        {/* Summary & Price (NO FORMULA) */}
        <div className="rounded-xl border border-[#e3d5c3] bg-white p-4">
          <div className="mb-3 space-y-1.5 text-sm">
            <div className="flex justify-between border-b border-dashed border-[#e3d5c3] pb-1.5">
              <span className="text-[#655344]">Total Drawn Length</span>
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

          <div className="flex items-center justify-between rounded-xl bg-[#4a2c18] px-4 py-3.5 text-white">
            <div>
              <span className="block text-xs text-[#e4c4a2]">Estimated Frame Price</span>
              <strong className="text-2xl">₹{formatINR(calc.priceTotal)}</strong>
            </div>
            <button
              type="button"
              disabled={bars.length === 0 || totalLen.decimalFt <= 0}
              onClick={() =>
                onAddToEstimate({
                  title: bars.length === 3 ? "Wooden Door (U-Type)" : `Custom Frame (${bars.length} pcs)`,
                  spec: `${totalLen.normFt}'-${totalLen.normIn}" total (${bars.length} pcs)`,
                  sectionLabel: `${widthIn}" × ${breadthIn}"`,
                  sizeSummary: `${totalLen.normFt}'-${totalLen.normIn}" Total (${bars.length} pcs)`,
                  qty,
                  cft: calc.cftTotal,
                  price: calc.priceTotal,
                  bars: bars.map((b) => ({ ...b })),
                })
              }
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#a64b1e] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#883b15] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              Add to List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
