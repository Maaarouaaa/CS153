import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';
import { Globe } from 'lucide-react';

export function Scene5() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),   // Wordmark
      setTimeout(() => setPhase(2), 2000),  // Tagline
      setTimeout(() => setPhase(3), 4000),  // URL
      setTimeout(() => setPhase(4), 8000),  // Hold and end
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--color-primary)] overflow-hidden text-white"
      {...sceneTransitions.clipPolygon}
    >
      {/* Dynamic Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-px h-screen bg-white"
            style={{ left: `${(i / 20) * 100}%` }}
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 0.5, scaleY: 1 }}
            transition={{ duration: 2, delay: i * 0.1, ease: "easeInOut" }}
          />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.div
            key={`h-${i}`}
            className="absolute h-px w-full bg-white"
            style={{ top: `${(i / 10) * 100}%` }}
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 0.5, scaleX: 1 }}
            transition={{ duration: 2, delay: i * 0.2, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center text-center">
        
        {/* Wordmark */}
        <motion.div
          className="flex items-center gap-6 mb-8"
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={phase >= 1 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <Globe size={80} className="text-white drop-shadow-lg" />
          </motion.div>
          <h1 className="text-8xl font-display font-black tracking-tighter drop-shadow-lg">
            Langlytics
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          className="text-3xl font-display text-white/90 font-medium mb-16 tracking-wide"
          initial={{ opacity: 0, y: 20 }}
          animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Every language deserves to be counted.
        </motion.p>

        {/* URL / Badge */}
        <motion.div
          className="px-8 py-4 bg-white text-[var(--color-primary)] font-bold text-2xl rounded-2xl shadow-2xl flex flex-col items-center gap-2"
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={phase >= 3 ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
          langlytics.stanford.edu
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-widest block">
            Stanford AI Lab
          </span>
        </motion.div>

      </div>
    </motion.div>
  );
}
