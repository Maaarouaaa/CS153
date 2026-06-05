import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

// SVG arc gauge — draws from 0 to given score/100
function ArcGauge({ score, color }: { score: number; color: string }) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 88;
  const startAngle = -220;
  const sweepAngle = 260;
  const toRad = (d: number) => (d * Math.PI) / 180;

  const arcPath = (from: number, to: number) => {
    const x1 = cx + r * Math.cos(toRad(from));
    const y1 = cy + r * Math.sin(toRad(from));
    const x2 = cx + r * Math.cos(toRad(to));
    const y2 = cy + r * Math.sin(toRad(to));
    const large = to - from > 180 ? 1 : 0;
    return `M${x1},${y1} A${r},${r},0,${large},1,${x2},${y2}`;
  };

  const trackEnd = startAngle + sweepAngle;
  const filled = startAngle + sweepAngle * (score / 100);
  const trackLen = 2 * Math.PI * r * (sweepAngle / 360);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Track */}
      <path d={arcPath(startAngle, trackEnd)} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={14} strokeLinecap="round" />
      {/* Filled arc */}
      <motion.path
        d={arcPath(startAngle, trackEnd)}
        fill="none"
        stroke={color}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={`${trackLen} ${trackLen}`}
        initial={{ strokeDashoffset: trackLen }}
        animate={{ strokeDashoffset: trackLen * (1 - score / 100) }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
        style={{ filter: `drop-shadow(0 0 8px ${color}60)` }}
      />
      {/* Score text */}
      <motion.text
        x={cx} y={cy - 8} textAnchor="middle"
        fill="#E8E8E9" fontSize={42} fontWeight={800}
        fontFamily="'Plus Jakarta Sans', sans-serif"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8, duration: 0.5 }}
      >
        {score}
      </motion.text>
      <motion.text
        x={cx} y={cy + 18} textAnchor="middle"
        fill="rgba(232,232,233,0.45)" fontSize={14} fontWeight={500}
        fontFamily="'Plus Jakarta Sans', sans-serif"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0, duration: 0.5 }}
      >
        out of 100
      </motion.text>
    </svg>
  );
}

const EXAMPLES = [
  { lang: 'Tamazight', score: 36, tier: 'Tier 4', color: '#f97316', cats: [9, 6, 5, 5, 5, 4, 4] },
  { lang: 'Quechua',   score: 44, tier: 'Tier 4', color: '#f59e0b', cats: [10, 8, 7, 6, 6, 5, 5] },
  { lang: 'Cherokee',  score: 63, tier: 'Tier 3', color: '#10b981', cats: [12, 10, 8, 7, 7, 7, 8] },
];

const CAT_LABELS = ['Unicode', 'Font', 'Keyboard', 'Corpus', 'MT', 'Speech', 'LLM'];

export function Scene3() {
  const [phase, setPhase] = useState(0);
  const [exIdx, setExIdx] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 900),
      setTimeout(() => setPhase(3), 2000),
      setTimeout(() => setExIdx(1), 5000),
      setTimeout(() => setExIdx(2), 8500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  const ex = EXAMPLES[exIdx];

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="absolute left-[8vw] top-[7vh]">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          animate={phase >= 1 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div style={{ width: '28px', height: '1.5px', background: '#3b82f6' }} />
          <span style={{
            fontSize: '1vw', fontWeight: 600, letterSpacing: '0.22em',
            textTransform: 'uppercase', color: '#3b82f6',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            Digital Inclusion Score
          </span>
        </motion.div>
        <motion.h2
          style={{
            fontSize: '4vw', fontWeight: 800, letterSpacing: '-0.03em',
            lineHeight: 1.08, color: '#E8E8E9', marginTop: '1.5vh',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          One score.<br />
          <span style={{ color: '#3b82f6' }}>Seven layers</span> of truth.
        </motion.h2>
      </div>

      {/* Gauge + language info — center */}
      <div className="absolute top-[50vh] left-[50vw]" style={{ transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
        <AnimatedKey k={exIdx}>
          <ArcGauge score={ex.score} color={ex.color} />
        </AnimatedKey>
        <motion.div
          key={`lang-${exIdx}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <p style={{
            fontSize: '2.2vw', fontWeight: 800, color: '#E8E8E9',
            marginTop: '1vh', fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            {ex.lang}
          </p>
          <span style={{
            display: 'inline-block',
            fontSize: '1vw', fontWeight: 600,
            color: ex.color,
            background: `${ex.color}18`,
            border: `1px solid ${ex.color}40`,
            borderRadius: '99px',
            padding: '0.3vh 1.2vw',
            marginTop: '0.8vh',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            {ex.tier} — Critically Underserved
          </span>
        </motion.div>
      </div>

      {/* Category bar grid — right */}
      <div
        className="absolute right-[6vw] top-[50vh] flex flex-col gap-[1.5vh]"
        style={{ width: '22vw', transform: 'translateY(-50%)' }}
      >
        {phase >= 3 && CAT_LABELS.map((cat, i) => {
          const score = ex.cats[i];
          const pct = (score / 15) * 100;
          const catColor = pct >= 70 ? '#10b981' : pct >= 50 ? '#f59e0b' : pct >= 35 ? '#f97316' : '#ef4444';
          return (
            <motion.div
              key={`${cat}-${exIdx}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
            >
              <div className="flex justify-between mb-[0.4vh]">
                <span style={{ fontSize: '1.05vw', color: 'rgba(232,232,233,0.6)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {cat}
                </span>
                <span style={{ fontSize: '1.05vw', fontWeight: 700, color: catColor, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {score}/15
                </span>
              </div>
              <div style={{ height: '3px', background: 'rgba(255,255,255,0.07)', borderRadius: '2px', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: catColor, borderRadius: '2px' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.1 + i * 0.06, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Left legend */}
      <motion.div
        className="absolute left-[8vw] bottom-[10vh]"
        initial={{ opacity: 0 }}
        animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-[2vw]">
          {[
            { label: 'Tier 1–2', color: '#10b981', sub: 'Well supported' },
            { label: 'Tier 3', color: '#f59e0b', sub: 'Emerging' },
            { label: 'Tier 4–5', color: '#ef4444', sub: 'Underserved' },
          ].map(({ label, color, sub }) => (
            <div key={label} className="flex items-center gap-[0.6vw]">
              <div className="rounded-full" style={{ width: 8, height: 8, background: color }} />
              <div>
                <p style={{ fontSize: '1vw', fontWeight: 700, color, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{label}</p>
                <p style={{ fontSize: '0.85vw', color: 'rgba(232,232,233,0.4)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

// Helper: re-animate child when key changes
function AnimatedKey({ k, children }: { k: number; children: React.ReactNode }) {
  return (
    <motion.div
      key={k}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
