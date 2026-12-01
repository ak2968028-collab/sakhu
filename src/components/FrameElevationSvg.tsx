"use client";

import type { DrawnWoodBar } from "@/components/ManualFrameDrawer";

interface FrameElevationSvgProps {
  title: string;
  sizeSummary: string;
  sectionLabel: string;
  qty: number;
  widthLabel?: string;
  heightLabel?: string;
  bars?: DrawnWoodBar[];
}

export function FrameElevationSvg({
  title,
  sizeSummary,
  sectionLabel,
  qty,
  widthLabel,
  heightLabel,
  bars,
}: FrameElevationSvgProps) {
  const hasCustomBars = bars && bars.length > 0;

  return (
    <div className="flex flex-col items-center text-center font-sans">
      <div className="text-[11px] font-bold uppercase tracking-wide text-black">
        DOOR ELEVATION / LAYOUT
      </div>
      <div className="mb-2 text-[10px] text-neutral-700">
        {sizeSummary} | Wood section: {sectionLabel}
      </div>

      <svg
        viewBox="0 0 360 320"
        className="w-full max-w-[320px] text-black"
        aria-label={`${title} elevation layout`}
      >
        {/* Left height dimension line */}
        <line x1="48" y1="30" x2="48" y2="265" stroke="#444" strokeWidth="0.9" />
        <line x1="43" y1="30" x2="53" y2="30" stroke="#444" strokeWidth="0.9" />
        <line x1="43" y1="265" x2="53" y2="265" stroke="#444" strokeWidth="0.9" />
        <text
          x="36"
          y="148"
          fontSize="9"
          fontWeight="700"
          textAnchor="middle"
          fill="#111"
          transform="rotate(-90 36 148)"
        >
          {heightLabel || "HEIGHT"}
        </text>

        {/* Bottom width dimension line */}
        <line x1="80" y1="282" x2="275" y2="282" stroke="#444" strokeWidth="0.9" />
        <line x1="80" y1="277" x2="80" y2="287" stroke="#444" strokeWidth="0.9" />
        <line x1="275" y1="277" x2="275" y2="287" stroke="#444" strokeWidth="0.9" />
        <text x="177" y="295" fontSize="9" fontWeight="700" textAnchor="middle" fill="#111">
          {widthLabel || "WIDTH"}
        </text>

        {/* Frame Drawing */}
        {hasCustomBars ? (
          <g transform="translate(65, 18) scale(0.52, 0.74)">
            {bars.map((bar, idx) => {
              const mx = (bar.x1 + bar.x2) / 2;
              const my = (bar.y1 + bar.y2) / 2;
              return (
                <g key={bar.id}>
                  <line
                    x1={bar.x1}
                    y1={bar.y1}
                    x2={bar.x2}
                    y2={bar.y2}
                    stroke="#111111"
                    strokeWidth="4"
                    strokeLinecap="square"
                  />
                  <text
                    x={mx}
                    y={my - 8}
                    fontSize="15"
                    fontWeight="700"
                    textAnchor="middle"
                    fill="#111"
                  >
                    #{idx + 1}: {bar.ft}&apos;-{bar.inch}&quot;
                  </text>
                </g>
              );
            })}
          </g>
        ) : (
          /* Standard crisp U-type Door Elevation exactly like PDF */
          <g>
            <polyline
              points="80,265 80,30 275,30 275,265"
              fill="none"
              stroke="#111111"
              strokeWidth="2.2"
            />
            <text x="177" y="142" fontSize="10" fontWeight="700" textAnchor="middle" fill="#111">
              {title.toUpperCase()}
            </text>
            <text x="177" y="156" fontSize="9" textAnchor="middle" fill="#333">
              QTY: {qty} NOS.
            </text>
          </g>
        )}

        {/* Right Wood Section Callout */}
        <line x1="275" y1="145" x2="294" y2="145" stroke="#111" strokeWidth="0.9" />
        <polygon points="275,145 281,142 281,148" fill="#111" />
        <text x="298" y="141" fontSize="8.5" fontWeight="700" fill="#111">
          WOOD SECTION
        </text>
        <text x="298" y="152" fontSize="8.5" fill="#111">
          {sectionLabel}
        </text>

        {/* Bottom Caption */}
        <text x="180" y="311" fontSize="8.5" textAnchor="middle" fill="#222">
          Size: {sizeSummary} | Wood section: {sectionLabel} | Quantity: {qty} Nos.
        </text>
      </svg>
    </div>
  );
}
