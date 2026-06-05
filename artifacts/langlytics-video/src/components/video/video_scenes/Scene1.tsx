import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const BIG = '7,000+'.split('');
const SMALL_LANGS = ['Yoruba', 'Tamazight', 'Quechua', 'Inuktitut', 'Cherokee', 'Sindhi'];

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1000),
      setTimeout(() => setPhase(3), 2400),
      setTimeout(() => setPhase(4), 4200),
      setTimeout(() => setPhase(5), 6000),
      setTimeout(() => setPhase(6), 8200),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6 }}
    >
      {/* Floating language names — background layer */}
      {SMALL_LANGS.map((lang, i) => (
        <motion.span
          key={lang}
          className="absolute text-[1.2vw] font-medium tracking-widest uppercase"
          style={{
            color: 'rgba(59,130,246,0.25)',
            left: `${8 + i * 14}%`,
            top: `${18 + (i % 2) * 52}%`,
            fontFamily: "'Plus Jakarta Sans', sans-serif",
          }}
          initial={{ opacity: 0 }}
          animate={phase >= 2 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: i * 0.12, duration: 0.6 }}
        >
          {lang}
        </motion.span>
      ))}

      {/* Main composition — left-aligned, asymmetric */}
      <div className="absolute left-[8vw] top-[20vh]" style={{ maxWidth: '55vw' }}>

        {/* Pre-label */}
        <motion.div
          className="flex items-center gap-3 mb-[3vh]"
          initial={{ opacity: 0, x: -20 }}
          animate={phase >= 1 ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="w-8 h-[1.5px] bg-blue-500" />
          <span className="text-[1vw] font-semibold tracking-[0.25em] uppercase text-blue-400"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            The Invisible Gap
          </span>
        </motion.div>

        {/* Giant number — per-character stagger */}
        <div className="flex items-end gap-[0.5vw] mb-[2.5vh]" style={{ lineHeight: 1 }}>
          {BIG.map((char, i) => (
            <motion.span
              key={i}
              className="inline-block font-black"
              style={{
                fontSize: '14vw',
                color: '#E8E8E9',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                letterSpacing: '-0.03em',
              }}
              initial={{ opacity: 0, y: 60, rotateX: -35 }}
              animate={phase >= 2 ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 60, rotateX: -35 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28, delay: phase >= 2 ? i * 0.05 : 0 }}
            >
              {char}
            </motion.span>
          ))}
        </div>

        {/* Subtitle 1 */}
        <motion.p
          className="font-medium"
          style={{
            fontSize: '2.4vw',
            color: 'rgba(232,232,233,0.72)',
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            letterSpacing: '-0.01em',
          }}
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          animate={phase >= 3 ? { opacity: 1, filter: 'blur(0px)' } : { opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.7 }}
        >
          languages spoken worldwide.
        </motion.p>

        {/* Divider line */}
        <motion.div
          className="my-[3vh]"
          style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }}
          initial={{ scaleX: 0, originX: 0 }}
          animate={phase >= 4 ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Critical stat */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <span
            className="font-black"
            style={{ fontSize: '5.5vw', color: '#ef4444', letterSpacing: '-0.03em', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            Fewer than 50
          </span>
          <p
            className="font-medium mt-[1vh]"
            style={{ fontSize: '2vw', color: 'rgba(232,232,233,0.60)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}
          >
            are meaningfully supported by AI.
          </p>
        </motion.div>
      </div>

      {/* Right side: stacked vertical indicators */}
      <div className="absolute right-[8vw] top-[50vh] flex flex-col gap-[1.5vh]" style={{ transform: 'translateY(-50%)' }}>
        {[
          { label: 'LLM support', pct: 8, color: '#ef4444' },
          { label: 'Machine translation', pct: 15, color: '#f97316' },
          { label: 'Speech / TTS', pct: 12, color: '#f59e0b' },
          { label: 'Digital corpus', pct: 22, color: '#f59e0b' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            className="flex flex-col gap-[0.4vh]"
            style={{ width: '22vw' }}
            initial={{ opacity: 0, x: 30 }}
            animate={phase >= 5 ? { opacity: 1, x: 0 } : { opacity: 0, x: 30 }}
            transition={{ delay: i * 0.1, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex justify-between items-center">
              <span style={{ fontSize: '1.1vw', color: 'rgba(232,232,233,0.55)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {item.label}
              </span>
              <span style={{ fontSize: '1.1vw', color: item.color, fontWeight: 700, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                {item.pct}%
              </span>
            </div>
            <div className="rounded-full overflow-hidden" style={{ height: '3px', background: 'rgba(255,255,255,0.08)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: item.color }}
                initial={{ width: 0 }}
                animate={phase >= 5 ? { width: `${item.pct}%` } : { width: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </motion.div>
        ))}
        <motion.p
          style={{ fontSize: '0.95vw', color: 'rgba(232,232,233,0.35)', fontFamily: "'Plus Jakarta Sans', sans-serif", marginTop: '1vh' }}
          initial={{ opacity: 0 }}
          animate={phase >= 6 ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          % of &gt;7,000 world languages
        </motion.p>
      </div>
    </motion.div>
  );
}
