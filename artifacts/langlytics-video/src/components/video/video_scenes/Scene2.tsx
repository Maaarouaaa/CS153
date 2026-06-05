import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const DIMS = [
  { label: 'Unicode / Script', color: '#3b82f6', sub: 'Encoding & rendering' },
  { label: 'Font & Display', color: '#6366f1', sub: 'Platform font coverage' },
  { label: 'Keyboard Input', color: '#8b5cf6', sub: 'Input methods & IME' },
  { label: 'Web & Corpus', color: '#10b981', sub: 'Digital text presence' },
  { label: 'Machine Translation', color: '#f59e0b', sub: 'MT model availability' },
  { label: 'Speech / TTS', color: '#f97316', sub: 'ASR & voice coverage' },
  { label: 'LLM & Tokenizer', color: '#ef4444', sub: 'Foundation model parity' },
];

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 150),
      setTimeout(() => setPhase(2), 700),
      setTimeout(() => setPhase(3), 1400),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
    >
      {/* Left panel: title */}
      <div className="absolute left-[8vw] top-[20vh]" style={{ maxWidth: '32vw' }}>
        <motion.div
          className="flex items-center gap-3 mb-[3vh]"
          initial={{ opacity: 0, x: -16 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -16 }}
          transition={{ duration: 0.45 }}
        >
          <div className="rounded-full" style={{ width: '8px', height: '8px', background: '#10b981' }} />
          <span style={{
            fontSize: '1vw', fontWeight: 600, letterSpacing: '0.22em',
            textTransform: 'uppercase', color: '#10b981',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            Diagnostic Engine
          </span>
        </motion.div>

        <motion.h2
          style={{
            fontSize: '4.5vw', fontWeight: 800, lineHeight: 1.06,
            letterSpacing: '-0.03em', color: '#E8E8E9',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
          initial={{ opacity: 0, y: 24 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
        >
          Seven<br />
          <span style={{ color: '#10b981' }}>dimensions</span><br />
          of digital<br />inclusion.
        </motion.h2>

        <motion.p
          style={{
            fontSize: '1.3vw', color: 'rgba(232,232,233,0.5)',
            marginTop: '2.5vh', lineHeight: 1.55,
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Every layer of language infrastructure
          scored 0–15 for a 0–100 total.
        </motion.p>

        {/* Thin vertical rule */}
        <motion.div
          style={{
            width: '1.5px', background: 'linear-gradient(180deg, #10b981 0%, transparent 100%)',
            marginTop: '3vh',
          }}
          initial={{ height: 0 }}
          animate={phase >= 2 ? { height: '8vh' } : { height: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>

      {/* Right panel: dimension cards */}
      <div
        className="absolute right-[6vw] top-[10vh] flex flex-col gap-[1.4vh]"
        style={{ width: '44vw' }}
      >
        {DIMS.map((dim, i) => (
          <motion.div
            key={dim.label}
            className="flex items-center gap-[1.5vw]"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '10px',
              padding: '1.2vh 1.6vw',
            }}
            initial={{ opacity: 0, x: 40, filter: 'blur(4px)' }}
            animate={phase >= 3 ? { opacity: 1, x: 0, filter: 'blur(0px)' } : { opacity: 0, x: 40, filter: 'blur(4px)' }}
            transition={{ delay: i * 0.08, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Color dot */}
            <motion.div
              className="rounded-full shrink-0"
              style={{ width: '10px', height: '10px', background: dim.color }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.8 + i * 0.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            {/* Labels */}
            <div className="flex-1 min-w-0">
              <p style={{
                fontSize: '1.25vw', fontWeight: 700, color: '#E8E8E9',
                fontFamily: "'Plus Jakarta Sans', sans-serif"
              }}>
                {dim.label}
              </p>
              <p style={{
                fontSize: '0.95vw', color: 'rgba(232,232,233,0.4)',
                fontFamily: "'Plus Jakarta Sans', sans-serif"
              }}>
                {dim.sub}
              </p>
            </div>
            {/* Score range */}
            <div className="shrink-0 flex items-center gap-[0.6vw]">
              <div style={{ width: '6vw', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', background: dim.color, borderRadius: '2px' }}
                  initial={{ width: 0 }}
                  animate={phase >= 3 ? { width: `${30 + i * 7}%` } : { width: 0 }}
                  transition={{ delay: 0.3 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span style={{ fontSize: '0.95vw', color: dim.color, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                /15
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
