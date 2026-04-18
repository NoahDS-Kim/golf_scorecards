"use client";

import { useMemo, useState } from "react";

interface ScorePoint {
  date: string;
  score: number;
  courseName: string;
}

interface Props {
  data: ScorePoint[];
  best: number | null;
}

export default function ScoreHistoryChart({ data, best }: Props) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    point: ScorePoint;
  } | null>(null);

  const sorted = useMemo(
    () => [...data].sort((a, b) => a.date.localeCompare(b.date)),
    [data]
  );

  if (sorted.length < 2) {
    return (
      <div
        className="rounded-2xl p-5 mb-6 flex items-center justify-center glass-panel"
        style={{ minHeight: 140 }}
      >
        <p className="text-sm font-medium text-slate-500">
          At least 2 rounds needed to show chart
        </p>
      </div>
    );
  }

  const W = 600;
  const H = 200;
  const PAD = { top: 20, right: 24, bottom: 48, left: 44 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;

  const scores = sorted.map((d) => d.score);
  const minScore = Math.min(...scores);
  const maxScore = Math.max(...scores);
  const scoreRange = maxScore - minScore || 1;
  const avg = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;

  const yMin = minScore - Math.max(1, scoreRange * 0.15);
  const yMax = maxScore + Math.max(1, scoreRange * 0.15);
  const yRange = yMax - yMin;

  function xPos(i: number) {
    return PAD.left + (i / (sorted.length - 1)) * chartW;
  }

  function yPos(score: number) {
    return PAD.top + chartH - ((score - yMin) / yRange) * chartH;
  }

  const linePath = sorted
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xPos(i)} ${yPos(d.score)}`)
    .join(" ");

  const areaPath =
    linePath +
    ` L ${xPos(sorted.length - 1)} ${PAD.top + chartH}` +
    ` L ${xPos(0)} ${PAD.top + chartH} Z`;

  const yTicks = Array.from({ length: 4 }, (_, i) => {
    const val = yMin + (yRange * i) / 3;
    return Math.round(val);
  });

  const maxLabels = Math.min(sorted.length, 6);
  const labelIndices = Array.from({ length: maxLabels }, (_, i) =>
    Math.round((i / (maxLabels - 1)) * (sorted.length - 1))
  );

  function formatShortDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  const avgY = yPos(avg);

  return (
    <div className="rounded-2xl p-5 mb-6 glass-panel">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-extrabold text-slate-200 text-base">Score History</h2>
        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-0.5 rounded" style={{ backgroundColor: "#22c55e" }} />
            Score
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block w-3 h-0.5 rounded" style={{ backgroundColor: "#f59e0b", opacity: 0.8 }} />
            Avg {avg}
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto pb-1">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          style={{ minWidth: 280, maxHeight: 230 }}
          onMouseLeave={() => setTooltip(null)}
        >
          <defs>
            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22c55e" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#22c55e" stopOpacity="0" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Grid lines + Y ticks */}
          {yTicks.map((val) => (
            <g key={val}>
              <line
                x1={PAD.left}
                y1={yPos(val)}
                x2={PAD.left + chartW}
                y2={yPos(val)}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 8}
                y={yPos(val) + 4}
                textAnchor="end"
                fontSize="10"
                fontWeight="600"
                fill="#475569"
              >
                {val}
              </text>
            </g>
          ))}

          {/* Average line */}
          <line
            x1={PAD.left}
            y1={avgY}
            x2={PAD.left + chartW}
            y2={avgY}
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            opacity="0.6"
          />

          {/* Area fill */}
          <path d={areaPath} fill="url(#areaGrad)" />

          {/* Line */}
          <path
            d={linePath}
            fill="none"
            stroke="#22c55e"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
          />

          {/* X axis labels */}
          {labelIndices.map((idx) => (
            <text
              key={idx}
              x={xPos(idx)}
              y={H - 6}
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#475569"
            >
              {formatShortDate(sorted[idx].date)}
            </text>
          ))}

          {/* Data points + hover targets */}
          {sorted.map((d, i) => {
            const cx = xPos(i);
            const cy = yPos(d.score);
            const isBest = d.score === best;
            return (
              <g key={i}>
                <rect
                  x={cx - 16}
                  y={PAD.top}
                  width={32}
                  height={chartH}
                  fill="transparent"
                  onMouseEnter={() => setTooltip({ x: cx, y: cy, point: d })}
                  style={{ cursor: "pointer" }}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isBest ? 6 : 4}
                  fill={isBest ? "#22c55e" : "#0b1409"}
                  stroke="#22c55e"
                  strokeWidth={isBest ? 0 : 2}
                />
                {isBest && (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={10}
                    fill="none"
                    stroke="#22c55e"
                    strokeWidth="1.5"
                    opacity="0.4"
                  />
                )}
              </g>
            );
          })}

          {/* Tooltip */}
          {tooltip && (() => {
            const tx = tooltip.x;
            const ty = tooltip.y;
            const boxW = 120;
            const boxH = 50;
            const bx = Math.min(Math.max(tx - boxW / 2, 4), W - boxW - 4);
            const by = ty - boxH - 12 < PAD.top ? ty + 12 : ty - boxH - 12;
            return (
              <g>
                <rect
                  x={bx}
                  y={by}
                  width={boxW}
                  height={boxH}
                  rx="10"
                  fill="rgba(8,12,20,0.95)"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="1"
                />
                <text
                  x={bx + boxW / 2}
                  y={by + 18}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="600"
                  fill="#64748b"
                >
                  {formatShortDate(tooltip.point.date)}
                </text>
                <text
                  x={bx + boxW / 2}
                  y={by + 38}
                  textAnchor="middle"
                  fontSize="15"
                  fontWeight="900"
                  fill={tooltip.point.score === best ? "#22c55e" : "#ede8d8"}
                >
                  {tooltip.point.score}
                  {tooltip.point.score === best ? " ★ Best" : ""}
                </text>
              </g>
            );
          })()}
        </svg>
      </div>
    </div>
  );
}
