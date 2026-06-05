import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions, charVariants, staggerConfigs } from '@/lib/video';
import { Globe, Cpu, Languages } from 'lucide-react';

export function Scene1() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),   // "7,000+ languages"
      setTimeout(() => setPhase(2), 2500),  // "only < 50 supported"
      setTimeout(() => setPhase(3), 5000),  // "Let's see it in action"
      setTimeout(() => setPhase(4), 7000),  // Exit
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--color-bg-dark)] text-white overflow-hidden"
      {...sceneTransitions.clipCircle}
    >
      {/* Background elements */}
      <motion.div className="absolute top-1/4 left-1/4 opacity-10"
        animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }}
        transition={{ duration: 10, repeat: Infinity }}
      >
        <Globe size={400} />
      </motion.div>

      <motion.div className="absolute bottom-1/4 right-1/4 opacity-10"
        animate={{ y: [0, 20, 0], rotate: [0, -10, 0] }}
        transition={{ duration: 12, repeat: Infinity }}
      >
        <Cpu size={300} />
      </motion.div>

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-12">
        {/* Phase 1 */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase === 1 ? { opacity: 1, scale: 1, y: 0 } : phase > 1 ? { opacity: 0, scale: 1.2, y: -50 } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="text-8xl font-display font-bold tracking-tight mb-4 text-[var(--color-primary)] drop-shadow-[0_0_15px_rgba(107,72,255,0.5)]">
            7,000+
          </div>
          <div className="text-4xl font-display text-[var(--color-bg-muted)]">
            languages in the world.
          </div>
        </motion.div>

        {/* Phase 2 */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={phase === 2 ? { opacity: 1, scale: 1, y: 0 } : phase > 2 ? { opacity: 0, scale: 1.2, y: -50 } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="text-8xl font-display font-bold tracking-tight mb-4 text-[var(--color-error)] drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]">
            &lt; 50
          </div>
          <div className="text-4xl font-display text-[var(--color-bg-muted)]">
            supported by major AI.
          </div>
        </motion.div>

        {/* Phase 3 */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0, scale: 0.8, filter: "blur(10px)" }}
          animate={phase >= 3 && phase < 4 ? { opacity: 1, scale: 1, filter: "blur(0px)" } : phase >= 4 ? { opacity: 0, scale: 1.2 } : { opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <div className="flex items-center gap-6 text-6xl font-display font-bold text-white tracking-tight">
            <Languages size={64} className="text-[var(--color-primary)]" />
            Let's see it in action.
          </div>
        </motion.div>
      </div>

    </motion.div>
  );
}
