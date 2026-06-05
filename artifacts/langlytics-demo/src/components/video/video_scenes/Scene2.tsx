import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';
import { MousePointer2, ShieldCheck, ChevronRight } from 'lucide-react';

export function Scene2() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),   // UI appears
      setTimeout(() => setPhase(2), 2000),  // Stats bar animates in
      setTimeout(() => setPhase(3), 4000),  // Cursor enters
      setTimeout(() => setPhase(4), 5500),  // Hover button
      setTimeout(() => setPhase(5), 6500),  // Click (pulse)
      setTimeout(() => setPhase(6), 8500),  // Exit prep
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-bg-light)] overflow-hidden"
      {...sceneTransitions.morphExpand}
    >
      {/* Background Decor */}
      <motion.div className="absolute top-0 right-0 w-[800px] h-[800px] rounded-full bg-[var(--color-primary)] opacity-5 blur-[120px] -translate-y-1/2 translate-x-1/3" />
      <motion.div className="absolute bottom-0 left-0 w-[600px] h-[600px] rounded-full bg-[var(--color-accent)] opacity-5 blur-[100px] translate-y-1/3 -translate-x-1/3" />

      {/* Browser Window Mockup */}
      <motion.div 
        className="relative w-[85vw] h-[80vh] bg-white rounded-2xl shadow-2xl border border-[var(--color-bg-muted)] overflow-hidden flex flex-col"
        initial={{ y: 50, opacity: 0, rotateX: 10 }}
        animate={phase >= 1 ? { y: 0, opacity: 1, rotateX: 0 } : { y: 50, opacity: 0, rotateX: 10 }}
        transition={{ duration: 1, ease: "easeOut", transformPerspective: 1200 }}
      >
        {/* Browser Chrome */}
        <div className="h-12 border-b border-[var(--color-bg-muted)] flex items-center px-6 gap-2 bg-gray-50/50">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="mx-auto px-12 py-1 bg-white rounded-md text-sm text-[var(--color-text-muted)] border border-gray-200 flex items-center gap-2">
            <ShieldCheck size={14} className="text-green-500" />
            langlytics.stanford.edu
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center relative overflow-hidden">
          <motion.div 
            className="mb-8 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-primary)]/10 text-[var(--color-primary)] text-sm font-semibold border border-[var(--color-primary)]/20"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            Stanford AI Lab — Digital Inclusion Research
          </motion.div>

          <motion.h1 
            className="text-[4vw] font-display font-bold tracking-tight text-[var(--color-text-primary)] leading-[1.1] mb-6 max-w-4xl"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            How digitally included is your language?
          </motion.h1>

          <motion.p 
            className="text-[1.5vw] text-[var(--color-text-secondary)] mb-12 max-w-3xl leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            Langlytics measures the digital infrastructure gap for any language across 7 dimensions of AI readiness.
          </motion.p>

          {/* Stats Bar */}
          <motion.div 
            className="flex items-center justify-center gap-12 mb-16 py-6 px-12 bg-[var(--color-bg-dark)] rounded-2xl shadow-lg border border-gray-800"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={phase >= 2 ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, type: "spring", bounce: 0.4 }}
          >
            <div className="text-left">
              <div className="text-3xl font-display font-bold text-white mb-1">7,000+</div>
              <div className="text-sm text-gray-400">Languages Worldwide</div>
            </div>
            <div className="w-px h-12 bg-gray-700" />
            <div className="text-left">
              <div className="text-3xl font-display font-bold text-white mb-1">~300</div>
              <div className="text-sm text-gray-400">With NLP Tooling</div>
            </div>
            <div className="w-px h-12 bg-gray-700" />
            <div className="text-left">
              <div className="text-3xl font-display font-bold text-[var(--color-error)] mb-1">&lt; 50</div>
              <div className="text-sm text-gray-400">Major AI Support</div>
            </div>
          </motion.div>

          {/* CTA Button */}
          <div className="relative">
            <motion.button 
              className="px-10 py-5 bg-[var(--color-primary)] text-white text-xl font-semibold rounded-xl flex items-center gap-3 shadow-xl shadow-[var(--color-primary)]/20 z-10 relative overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={phase >= 1 ? { opacity: 1, y: 0 } : {}}
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.5, delay: 1 }}
            >
              Run a Diagnostic <ChevronRight size={24} />
              
              {/* Ripple Effect on click */}
              {phase >= 5 && (
                <motion.div
                  className="absolute inset-0 bg-white opacity-50"
                  initial={{ scale: 0, opacity: 0.5, borderRadius: "50%" }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </motion.button>
            
            {/* Hover Glow */}
            <motion.div 
              className="absolute inset-0 bg-[var(--color-primary)] rounded-xl filter blur-xl opacity-0"
              animate={phase >= 4 && phase < 5 ? { opacity: 0.4 } : {}}
            />
          </div>
        </div>

        {/* Animated Cursor */}
        <motion.div
          className="absolute z-50 text-[var(--color-text-primary)] pointer-events-none drop-shadow-md"
          initial={{ x: "80vw", y: "60vh", opacity: 0 }}
          animate={
            phase >= 5 ? { x: "52vw", y: "65vh", scale: 0.9, opacity: 1 } : // Click
            phase >= 4 ? { x: "52vw", y: "65vh", scale: 1, opacity: 1 } : // Hover button
            phase >= 3 ? { x: "60vw", y: "70vh", opacity: 1 } : // Enter
            { x: "80vw", y: "60vh", opacity: 0 }
          }
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <MousePointer2 size={40} className="fill-white" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
