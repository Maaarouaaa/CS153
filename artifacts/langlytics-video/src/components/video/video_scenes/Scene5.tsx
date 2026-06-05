import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

const TAGLINE = 'Make language infrastructure'.split('');
const TAGLINE2 = 'gaps visible.'.split('');

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 200),
      setTimeout(() => setPhase(2), 1200),
      setTimeout(() => setPhase(3), 2500),
      setTimeout(() => setPhase(4), 4500),
      setTimeout(() => setPhase(5), 6500),
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.7 }}
    >
      {/* Expanding glow ring behind content */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '40vw', height: '40vw',
          background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)',
        }}
        initial={{ scale: 0.4, opacity: 0 }}
        animate={phase >= 1 ? { scale: 1, opacity: 1 } : { scale: 0.4, opacity: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
      />

      {/* Main content */}
      <div style={{ textAlign: 'center', zIndex: 1, maxWidth: '72vw' }}>

        {/* Wordmark */}
        <motion.div
          style={{ marginBottom: '4vh' }}
          initial={{ opacity: 0, y: -16 }}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <span style={{
            fontSize: '1.8vw', fontWeight: 800, letterSpacing: '-0.02em',
            color: '#3b82f6', fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            Langlytics
          </span>
          <span style={{
            display: 'inline-block',
            marginLeft: '0.6vw',
            fontSize: '0.85vw', fontWeight: 600, color: '#3b82f6',
            background: 'rgba(59,130,246,0.12)',
            border: '1px solid rgba(59,130,246,0.3)',
            borderRadius: '99px',
            padding: '0.2vh 0.7vw',
            verticalAlign: 'middle',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            beta
          </span>
        </motion.div>

        {/* Big tagline — per-character */}
        <div style={{ lineHeight: 1.08, marginBottom: '2.5vh' }}>
          <div>
            {TAGLINE.map((char, i) => (
              <motion.span
                key={`t1-${i}`}
                style={{
                  display: 'inline-block',
                  fontSize: '6vw', fontWeight: 800,
                  letterSpacing: '-0.03em', color: '#E8E8E9',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
                initial={{ opacity: 0, y: 50, rotateX: -30 }}
                animate={phase >= 2 ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 50, rotateX: -30 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28, delay: phase >= 2 ? i * 0.018 : 0 }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </div>
          <div>
            {TAGLINE2.map((char, i) => (
              <motion.span
                key={`t2-${i}`}
                style={{
                  display: 'inline-block',
                  fontSize: '6vw', fontWeight: 800,
                  letterSpacing: '-0.03em',
                  color: i < 4 ? '#3b82f6' : '#E8E8E9',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
                initial={{ opacity: 0, y: 50, rotateX: -30 }}
                animate={phase >= 2 ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 0, y: 50, rotateX: -30 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28, delay: phase >= 2 ? (TAGLINE.length * 0.018 + i * 0.025) : 0 }}
              >
                {char === ' ' ? '\u00A0' : char}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Sub-description */}
        <motion.p
          style={{
            fontSize: '1.5vw', color: 'rgba(232,232,233,0.5)',
            fontFamily: "'Plus Jakarta Sans', sans-serif", lineHeight: 1.55
          }}
          initial={{ opacity: 0, filter: 'blur(8px)' }}
          animate={phase >= 3 ? { opacity: 1, filter: 'blur(0px)' } : { opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.65 }}
        >
          An AI-powered digital inclusion diagnostic for underserved languages.
        </motion.p>

        {/* Divider + feature pills */}
        <motion.div
          style={{ marginTop: '4vh' }}
          initial={{ opacity: 0, y: 12 }}
          animate={phase >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center justify-center gap-[2vw]">
            {[
              '7-dimension scoring',
              'Tokenizer efficiency analysis',
              'Exportable inclusion reports',
            ].map((feat, i) => (
              <motion.span
                key={feat}
                style={{
                  fontSize: '0.95vw', fontWeight: 600,
                  color: 'rgba(232,232,233,0.55)',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  borderRadius: '99px',
                  padding: '0.5vh 1.2vw',
                  fontFamily: "'Plus Jakarta Sans', sans-serif"
                }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={phase >= 4 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.1, duration: 0.35 }}
              >
                {feat}
              </motion.span>
            ))}
          </div>
        </motion.div>

        {/* Closing glow line */}
        <motion.div
          style={{
            width: '100%', height: '1px', marginTop: '4vh',
            background: 'linear-gradient(90deg, transparent, #3b82f6, #10b981, transparent)',
          }}
          initial={{ scaleX: 0 }}
          animate={phase >= 5 ? { scaleX: 1 } : { scaleX: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </motion.div>
  );
}
