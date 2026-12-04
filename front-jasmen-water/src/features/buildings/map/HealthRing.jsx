import { useId } from "react";

const RADIUS = 42;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const FONT_SIZE_BY_DIGITS = { 1: 32, 2: 27, 3: 20 };

function clampPercent(percent) {
  const numericPercent = Number(percent);
  if (!Number.isFinite(numericPercent)) return 0;
  return Math.min(100, Math.max(0, Math.round(numericPercent)));
}

function HealthRing({
  percent,
  label,
  className = "h-[110px] w-[110px]",
  onDark = false,
}) {
  const gradientId = useId();
  const safePercent = clampPercent(percent);
  const dashOffset = CIRCUMFERENCE * (1 - safePercent / 100);
  const fontSize = FONT_SIZE_BY_DIGITS[String(safePercent).length];

  return (
    <div className={`relative ${className}`} role="img" aria-label={label}>
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22d3ee" />
            <stop offset="1" stopColor={onDark ? "#ffffff" : "#1b5fdc"} />
          </linearGradient>
        </defs>
        <g transform="rotate(-90 50 50)">
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeOpacity={onDark ? 0.25 : 0.15}
            strokeWidth="9"
          />
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out motion-reduce:transition-none"
          />
        </g>
        <text
          x="50"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={fontSize}
          direction="ltr"
          aria-hidden="true"
          className={`font-extrabold tabular-nums ${onDark ? "fill-white" : "fill-textColor"}`}
        >
          {safePercent}%
        </text>
      </svg>
    </div>
  );
}

export default HealthRing;