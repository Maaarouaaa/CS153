import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const BARS = [
  { lang: 'English',    tpw: 1.15, color: '#10b981', efficiency: 'High' },
  { lang: 'French',     tpw: 1.25, color: '#10b981', efficiency: 'High' },
  { lang: 'Arabic',     tpw: 1.55, color: '#f59e0b', efficiency: 'Medium' },
  { lang: 'Quechua',    tpw: 2.20, color: '#f97316', efficiency: 'Low' },
  { lang: 'Tamazight',  tpw: 2.55, color: '#ef4444', efficiency: 'Low' },
];

const MAX_TPW = 3.0;

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 800),
      setTimeout(() => setPhase(3), 1600),
      setTimeout(() => setPhase(4), 4000),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.5 }}
    >
      {/* Left: title */}
      <div className="absolute left-[8vw] top-[15vh]" style={{ maxWidth: '35vw' }}>
        <motion.div
          className="flex items-center gap-3 mb-[2.5vh]"
          initial={{ opacity: 0, x: -16 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          transition={{ duration: 0.45 }}
        >
          <div style={{ width: '28px', height: '1.5px', background: '#f59e0b' }} />
          <span style={{
            fontSize: '1vw', fontWeight: 600, letterSpacing: '0.22em',
            textTransform: 'uppercase', color: '#f59e0b',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            Tokenizer Analysis
          </span>
        </motion.div>

        <motion.h2
          style={{
            fontSize: '4vw', fontWeight: 800, lineHeight: 1.08,
            letterSpacing: '-0.03em', color: '#E8E8E9',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        >
          Underserved languages
          cost <span style={{ color: '#ef4444' }}>more</span> to
          process by AI.
        </motion.h2>

        <motion.p
          style={{
            fontSize: '1.3vw', color: 'rgba(232,232,233,0.5)',
            marginTop: '2.5vh', lineHeight: 1.6,
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          Every extra token per word reduces effective context
          and raises API costs for speakers — a measurable,
          invisible structural disadvantage.
        </motion.p>

        {/* Context window illustration */}
        <motion.div
          style={{ marginTop: '3.5vh' }}
          initial={{ opacity: 0 }}
          animate={phase >= 4 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p style={{ fontSize: '0.95vw', color: 'rgba(232,232,233,0.4)', marginBottom: '1vh', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Usable context window (same model):
          </p>
          <div className="flex flex-col gap-[0.6vh]">
            {[
              { lang: 'English', pct: 100, color: '#10b981' },
              { lang: 'Tamazight', pct: 45, color: '#ef4444' },
            ].map(({ lang, pct, color }) => (
              <div key={lang}>
                <div className="flex justify-between" style={{ marginBottom: '0.3vh' }}>
                  <span style={{ fontSize: '1vw', color: 'rgba(232,232,233,0.55)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{lang}</span>
                  <span style={{ fontSize: '1vw', color, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>{pct}%</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <motion.div
                    style={{ height: '100%', background: color, borderRadius: '4px' }}
                    initial={{ width: 0 }}
                    animate={phase >= 4 ? { width: `${pct}%` } : { width: 0 }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right: horizontal bar chart */}
      <div
        className="absolute right-[6vw] top-[50vh] flex flex-col gap-[2.5vh]"
        style={{ width: '44vw', transform: 'translateY(-50%)' }}
      >
        <motion.p
          style={{ fontSize: '1vw', color: 'rgba(232,232,233,0.45)', fontFamily: "'Plus Jakarta Sans', sans-serif", marginBottom: '0.5vh' }}
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          Estimated tokens per word — vs. English baseline
        </motion.p>

        {BARS.map((bar, i) => {
          const pct = (bar.tpw / MAX_TPW) * 100;
          return (
            <motion.div
              key={bar.lang}
              initial={{ opacity: 0, x: 30 }}
              animate={phase >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
              transition={{ delay: i * 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex justify-between items-center" style={{ marginBottom: '0.5vh' }}>
                <span style={{ fontSize: '1.2vw', fontWeight: 700, color: '#E8E8E9', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  {bar.lang}
                </span>
                <div className="flex items-center gap-[0.8vw]">
                  <span style={{
                    fontSize: '0.85vw', fontWeight: 600, color: bar.color,
                    background: `${bar.color}18`, border: `1px solid ${bar.color}40`,
                    borderRadius: '99px', padding: '0.2vh 0.7vw',
                    fontFamily: "'Plus Jakarta Sans', sans-serif"
                  }}>
                    {bar.efficiency}
                  </span>
                  <span style={{ fontSize: '1.3vw', fontWeight: 800, color: bar.color, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                    {bar.tpw}×
                  </span>
                </div>
              </div>
              <div style={{ height: '10px', background: 'rgba(255,255,255,0.06)', borderRadius: '5px', overflow: 'hidden', position: 'relative' }}>
                <motion.div
                  style={{ height: '100%', background: bar.color, borderRadius: '5px' }}
                  initial={{ width: 0 }}
                  animate={phase >= 3 ? { width: `${pct}%` } : { width: 0 }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                />
                {/* English baseline marker */}
                <div style={{
                  position: 'absolute', top: 0, bottom: 0,
                  left: `${(1.15 / MAX_TPW) * 100}%`,
                  width: '1.5px', background: 'rgba(16,185,129,0.6)',
                }} />
              </div>
            </motion.div>
          );
        })}

        {/* Baseline label */}
        <motion.p
          style={{
            fontSize: '0.85vw', color: 'rgba(232,232,233,0.35)',
            fontFamily: "'Plus Jakarta Sans', sans-serif", marginTop: '0.5vh'
          }}
          initial={{ opacity: 0 }}
          animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
        >
          ↑ Green marker = English baseline (1.15 tokens/word) · Estimate using script-family heuristic
        </motion.p>
      </div>
    </motion.div>
  );
}
