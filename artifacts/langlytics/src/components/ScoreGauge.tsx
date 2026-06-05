import { OVERALL_GRADIENT, TIER_COLORS, type Tier } from "@/lib/diagnosticTypes";

interface ScoreGaugeProps {
  score: number;
  tier: Tier;
  tierLabel: string;
  size?: number;
}

export default function ScoreGauge({ score, tier, tierLabel, size = 200 }: ScoreGaugeProps) {
  const cx = size / 2;
  const cy = size / 2;
  const r = (size * 0.38);
  const strokeW = size * 0.07;

  // Arc: 220 degrees sweep, starting at 160deg (bottom-left)
  const startAngle = 160;
  const sweepAngle = 220;
  const endAngle = startAngle + sweepAngle;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const arcX = (deg: number) => cx + r * Math.cos(toRad(deg));
  const arcY = (deg: number) => cy + r * Math.sin(toRad(deg));

  const bgPath = [
    `M ${arcX(startAngle)} ${arcY(startAngle)}`,
    `A ${r} ${r} 0 1 1 ${arcX(endAngle)} ${arcY(endAngle)}`,
  ].join(" ");

  const filled = (score / 100) * sweepAngle;
  const fillEnd = startAngle + filled;
  const largeArc = filled > 180 ? 1 : 0;
  const fillPath = filled > 0 ? [
    `M ${arcX(startAngle)} ${arcY(startAngle)}`,
    `A ${r} ${r} 0 ${largeArc} 1 ${arcX(fillEnd)} ${arcY(fillEnd)}`,
  ].join(" ") : "";

  const color = OVERALL_GRADIENT(score);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={color} stopOpacity="0.7" />
            <stop offset="100%" stopColor={color} />
          </linearGradient>
        </defs>
        {/* Background track */}
        <path
          d={bgPath}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeW}
          strokeLinecap="round"
          className="text-muted/40"
        />
        {/* Fill arc */}
        {fillPath && (
          <path
            d={fillPath}
            fill="none"
            stroke="url(#gaugeGrad)"
            strokeWidth={strokeW}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 ${strokeW * 0.5}px ${color}60)` }}
          />
        )}
        {/* Score number */}
        <text
          x={cx}
          y={cy - size * 0.04}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.22}
          fontWeight="700"
          fill={color}
          fontFamily="inherit"
        >
          {score}
        </text>
        <text
          x={cx}
          y={cy + size * 0.14}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.08}
          fill="currentColor"
          opacity="0.5"
          fontFamily="inherit"
        >
          out of 100
        </text>
      </svg>

      {/* Tier badge */}
      <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${TIER_COLORS[tier]}`}>
        {tierLabel}
      </span>
    </div>
  );
}
