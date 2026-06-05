import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';
import { MousePointer2, ShieldCheck, Sparkles } from 'lucide-react';

const LANGUAGE_CARDS = [
  { name: 'English', script: 'Latin', score: 98, tier: 1, color: 'var(--color-success)' },
  { name: 'French', script: 'Latin', score: 94, tier: 1, color: 'var(--color-success)' },
  { name: 'Arabic', script: 'Arabic', score: 78, tier: 2, color: '#84CC16' }, // yellow-green
  { name: 'Tamazight/Berber', script: 'Tifinagh', score: 36, tier: 4, color: 'var(--color-warning)' },
  { name: 'Quechua', script: 'Latin', score: 22, tier: 5, color: 'var(--color-error)' },
];

export function Scene3() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),   // UI appears
      setTimeout(() => setPhase(2), 1500),  // Cards stagger in
      setTimeout(() => setPhase(3), 4000),  // Cursor moves to Tamazight
      setTimeout(() => setPhase(4), 5500),  // Hover Tamazight
      setTimeout(() => setPhase(5), 6500),  // Click Tamazight
      setTimeout(() => setPhase(6), 8000),  // Form fills
      setTimeout(() => setPhase(7), 9500),  // Click Generate
      setTimeout(() => setPhase(8), 11000), // Exit prep
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-bg-light)] overflow-hidden"
      {...sceneTransitions.wipe}
    >
      <motion.div 
        className="relative w-[85vw] h-[80vh] bg-white rounded-2xl shadow-2xl border border-[var(--color-bg-muted)] overflow-hidden flex flex-col"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Browser Chrome */}
        <div className="h-12 border-b border-[var(--color-bg-muted)] flex items-center px-6 gap-2 bg-gray-50/50 flex-shrink-0">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400" />
            <div className="w-3 h-3 rounded-full bg-amber-400" />
            <div className="w-3 h-3 rounded-full bg-green-400" />
          </div>
          <div className="mx-auto px-12 py-1 bg-white rounded-md text-sm text-[var(--color-text-muted)] border border-gray-200 flex items-center gap-2">
            <ShieldCheck size={14} className="text-green-500" />
            langlytics.stanford.edu/diagnostic
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Form */}
          <div className="w-[45%] p-10 flex flex-col border-r border-[var(--color-bg-muted)] bg-white relative">
            <h2 className="text-3xl font-display font-bold mb-2">New Diagnostic</h2>
            <p className="text-[var(--color-text-secondary)] mb-8">Enter language details or select a preset.</p>

            <div className="space-y-6 flex-1">
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700">Language Name</label>
                <div className="h-12 rounded-lg border border-gray-200 bg-gray-50 flex items-center px-4 relative overflow-hidden">
                  {phase >= 6 && (
                    <motion.span 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="font-medium"
                    >
                      Tamazight (Berber)
                    </motion.span>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2 text-gray-700">Script / Writing System</label>
                <div className="h-12 rounded-lg border border-gray-200 bg-gray-50 flex items-center px-4">
                  {phase >= 6 && (
                    <motion.span 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="font-medium"
                    >
                      Tifinagh
                    </motion.span>
                  )}
                </div>
              </div>
              <div className="flex-1 min-h-[120px]">
                <label className="block text-sm font-semibold mb-2 text-gray-700">Sample Text (Optional)</label>
                <div className="h-full rounded-lg border border-gray-200 bg-gray-50 p-4">
                  {phase >= 6 && (
                    <motion.span 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="font-medium font-display text-lg"
                    >
                      ⴰزⵓⵍ ⴼⵍⵍⴰⵡⵏ
                    </motion.span>
                  )}
                </div>
              </div>
            </div>

            <motion.button
              className="mt-8 w-full py-4 bg-[var(--color-primary)] text-white font-semibold rounded-xl flex justify-center items-center gap-2 shadow-lg shadow-[var(--color-primary)]/20 relative overflow-hidden"
              animate={phase >= 7 ? { scale: 0.98 } : { scale: 1 }}
            >
              <Sparkles size={20} />
              Generate Diagnostic Report
              {phase >= 7 && (
                <motion.div
                  className="absolute inset-0 bg-white opacity-50"
                  initial={{ scale: 0, opacity: 0.5, borderRadius: "50%" }}
                  animate={{ scale: 2, opacity: 0 }}
                  transition={{ duration: 0.6 }}
                />
              )}
            </motion.button>
          </div>

          {/* Right Panel: Presets */}
          <div className="w-[55%] bg-slate-50 p-10 overflow-hidden relative">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              Pre-built Examples
              <span className="px-2 py-0.5 rounded text-xs bg-slate-200 text-slate-600 font-medium">Auto-fill</span>
            </h3>
            
            <div className="space-y-4">
              {LANGUAGE_CARDS.map((lang, i) => {
                const isTamazight = lang.name.includes('Tamazight');
                const isSelected = phase >= 5 && isTamazight;
                const isHovered = phase >= 4 && phase < 5 && isTamazight;

                return (
                  <motion.div
                    key={lang.name}
                    className={`p-5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                      isSelected ? 'bg-[var(--color-primary)]/5 border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20' : 
                      isHovered ? 'bg-white border-[var(--color-primary)]/50 shadow-md' :
                      'bg-white border-gray-200 shadow-sm'
                    }`}
                    initial={{ opacity: 0, x: 50 }}
                    animate={phase >= 2 ? { opacity: 1, x: 0 } : { opacity: 0, x: 50 }}
                    transition={{ duration: 0.5, delay: i * 0.1 + 0.5 }}
                  >
                    <div>
                      <div className="font-bold text-lg">{lang.name}</div>
                      <div className="text-sm text-gray-500">{lang.script} script</div>
                    </div>
                    <div className="text-right flex items-center gap-6">
                      <div className="w-32 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full rounded-full"
                          style={{ backgroundColor: lang.color }}
                          initial={{ width: 0 }}
                          animate={phase >= 2 ? { width: `${lang.score}%` } : { width: 0 }}
                          transition={{ duration: 1, delay: i * 0.1 + 1, ease: "easeOut" }}
                        />
                      </div>
                      <div className="w-24 text-right">
                        <span className="font-bold text-xl" style={{ color: lang.color }}>{lang.score}</span>
                        <span className="text-xs text-gray-400 block">Tier {lang.tier}</span>
                      </div>
                    </div>

                    {/* Pulse on select */}
                    {isSelected && phase < 6 && (
                      <motion.div
                        className="absolute inset-0 bg-[var(--color-primary)] rounded-xl"
                        initial={{ opacity: 0.2, scale: 1 }}
                        animate={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.6 }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Animated Cursor */}
        <motion.div
          className="absolute z-50 text-[var(--color-text-primary)] pointer-events-none drop-shadow-md"
          initial={{ x: "80vw", y: "80vh", opacity: 0 }}
          animate={
            phase >= 7 ? { x: "20vw", y: "68vh", scale: 0.9, opacity: 1 } : // Click Generate
            phase >= 6 ? { x: "20vw", y: "68vh", scale: 1, opacity: 1 } : // Move to Generate
            phase >= 5 ? { x: "55vw", y: "48vh", scale: 0.9, opacity: 1 } : // Click Tamazight
            phase >= 4 ? { x: "55vw", y: "48vh", scale: 1, opacity: 1 } : // Hover Tamazight
            phase >= 3 ? { x: "80vw", y: "80vh", opacity: 1 } : // Enter
            { x: "80vw", y: "80vh", opacity: 0 }
          }
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <MousePointer2 size={40} className="fill-white" />
        </motion.div>

      </motion.div>
    </motion.div>
  );
}
