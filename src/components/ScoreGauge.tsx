"use client";

import { motion } from "framer-motion";

type Props = {
  score: number;
  size?: number;
  stroke?: number;
};

export function ScoreGauge({ score, size = 200, stroke = 12 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  /** Radius to the stroke centerline so the ring fits inside `size`. */
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(100, Math.max(0, score));
  /** Two values required: dash length and gap length (same), both full perimeter. */
  const dashPattern = `${circumference} ${circumference}`;
  /** Portion of the ring hidden by offsetting the dash = (1 - progress) of full turn. */
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="overflow-visible"
        aria-hidden
      >
        {/* SVG transform so dash starts at 12 o'clock (CSS rotate on <svg> can skew dash math in some engines). */}
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            className="stroke-neutral-200"
            strokeWidth={stroke}
          />
          <motion.circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            className="stroke-emerald-500"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={dashPattern}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="text-4xl font-semibold tracking-tight text-neutral-900 tabular-nums"
          key={clamped}
          initial={{ opacity: 0.4, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
        >
          {clamped}
          <span className="text-2xl font-semibold text-neutral-400">%</span>
        </motion.span>
        <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">
          Score
        </span>
      </div>
    </div>
  );
}
