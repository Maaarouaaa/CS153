import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { sceneTransitions } from '@/lib/video';
import { ShieldCheck, Download, Activity, FileText } from 'lucide-react';

const CATEGORIES = [
  { name: 'Unicode & Encoding', score: 85, color: '#10B981' },
  { name: 'Font Availability', score: 62, color: '#84CC16' },
  { name: 'Corpus/Data Volume', score: 25, color: '#EF4444' },
  { name: 'Machine Translation', score: 40, color: '#F59E0B' },
  { name: 'Speech Recognition', score: 15, color: '#EF4444' },
  { name: 'LLM Representation', score: 18, color: '#EF4444' },
  { name: 'Keyboard/Input', score: 70, color: '#84CC16' },
];

export function Scene4() {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase(1), 500),   // UI appears
      setTimeout(() => setPhase(2), 1500),  // Score gauge fills
      setTimeout(() => setPhase(3), 3000),  // Category bars stagger in
      setTimeout(() => setPhase(4), 6000),  // Tokenizer chart animates
      setTimeout(() => setPhase(5), 9000),  // Hover Export
      setTimeout(() => setPhase(6), 10500), // Click Export
      setTimeout(() => setPhase(7), 13000), // Exit prep
    ];
    return () => timers.forEach(t => clearTimeout(t));
  }, []);

  return (
    <motion.div 
      className="absolute inset-0 flex items-center justify-center bg-[var(--color-bg-dark)] overflow-hidden"
      {...sceneTransitions.zoomThrough}
    >
      <motion.div 
        className="relative w-[85vw] h-[85vh] bg-[var(--color-bg-light)] rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.3)] border border-gray-700 overflow-hidden flex flex-col"
      >
        {/* Browser Chrome (Dark Mode feel for Results) */}
        <div className="h-12 border-b border-gray-800 flex items-center px-6 gap-2 bg-[#1E293B] flex-shrink-0">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <div className="w-3 h-3 rounded-full bg-green-500" />
          </div>
          <div className="mx-auto px-12 py-1 bg-[#0F172A] rounded-md text-sm text-gray-400 border border-gray-700 flex items-center gap-2">
            <ShieldCheck size={14} className="text-[var(--color-primary)]" />
            langlytics.stanford.edu/report/tamazight
          </div>
        </div>

        {/* Header Area */}
        <div className="px-10 py-6 border-b border-gray-200 bg-white flex justify-between items-center flex-shrink-0">
          <div>
            <div className="text-sm font-semibold text-[var(--color-primary)] mb-1 uppercase tracking-wider">Diagnostic Report</div>
            <h1 className="text-4xl font-display font-bold flex items-center gap-3">
              Tamazight (Berber)
              <span className="px-3 py-1 bg-amber-100 text-amber-700 text-sm rounded-full font-bold">Tier 4</span>
            </h1>
          </div>
          
          <motion.button 
            className="px-6 py-3 bg-[var(--color-text-primary)] text-white rounded-lg flex items-center gap-2 font-semibold"
            animate={phase >= 6 ? { scale: 0.95 } : phase >= 5 ? { scale: 1.05 } : { scale: 1 }}
          >
            <Download size={18} />
            Export PDF Report
          </motion.button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-slate-50 p-10 flex gap-10 overflow-hidden">
          
          {/* Left Column: Gauge & Tokenizer */}
          <div className="w-1/3 flex flex-col gap-6">
            {/* Score Card */}
            <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-200 flex flex-col items-center text-center relative overflow-hidden">
              <h3 className="font-semibold text-gray-500 mb-6">Overall Inclusion Score</h3>
              
              {/* Fake Arc Gauge using SVG */}
              <div className="relative w-48 h-24 mb-4">
                <svg viewBox="0 0 100 50" className="w-full h-full overflow-visible">
                  <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="#E2E8F0" strokeWidth="12" strokeLinecap="round" />
                  <motion.path 
                    d="M 10 50 A 40 40 0 0 1 90 50" 
                    fill="none" 
                    stroke="var(--color-warning)" 
                    strokeWidth="12" 
                    strokeLinecap="round"
                    strokeDasharray="125.6"
                    initial={{ strokeDashoffset: 125.6 }}
                    animate={phase >= 2 ? { strokeDashoffset: 125.6 * (1 - 36/100) } : { strokeDashoffset: 125.6 }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center">
                  <motion.div 
                    className="text-6xl font-display font-black text-[var(--color-warning)]"
                    initial={{ opacity: 0, y: 20 }}
                    animate={phase >= 2 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
                    transition={{ duration: 0.5, delay: 1 }}
                  >
                    36
                  </motion.div>
                </div>
              </div>
              <p className="text-sm text-gray-500 max-w-[200px] mt-2">Significant infrastructure gaps detected.</p>
            </div>

            {/* Tokenizer Chart Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 flex-1 flex flex-col">
              <h3 className="font-semibold text-gray-500 mb-4 flex items-center gap-2">
                <Activity size={16} /> Tokenizer Efficiency
              </h3>
              <p className="text-xs text-gray-400 mb-6">Tokens per word compared to English baseline (lower is better).</p>
              
              <div className="flex-1 flex items-end gap-6 justify-center relative pt-4">
                {/* English Bar */}
                <div className="flex flex-col items-center gap-2 w-16">
                  <span className="text-sm font-bold text-gray-500">1.2</span>
                  <motion.div 
                    className="w-full bg-green-400 rounded-t-md"
                    initial={{ height: 0 }}
                    animate={phase >= 4 ? { height: '20%' } : { height: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                  <span className="text-xs text-gray-500 font-medium">English</span>
                </div>
                
                {/* Tamazight Bar */}
                <div className="flex flex-col items-center gap-2 w-16">
                  <motion.span 
                    className="text-sm font-bold text-red-500"
                    initial={{ opacity: 0 }}
                    animate={phase >= 4 ? { opacity: 1 } : { opacity: 0 }}
                    transition={{ delay: 1 }}
                  >
                    4.8
                  </motion.span>
                  <motion.div 
                    className="w-full bg-red-400 rounded-t-md"
                    initial={{ height: 0 }}
                    animate={phase >= 4 ? { height: '80%' } : { height: 0 }}
                    transition={{ duration: 1, ease: "backOut", delay: 0.2 }}
                  />
                  <span className="text-xs text-gray-800 font-bold">Tamazight</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: 7 Categories */}
          <div className="w-2/3 bg-white rounded-xl p-8 shadow-sm border border-gray-200 flex flex-col">
            <h3 className="font-semibold text-gray-500 mb-8 text-xl flex items-center gap-2">
              <FileText size={20} /> 7-Dimension Breakdown
            </h3>

            <div className="flex-1 flex flex-col justify-between">
              {CATEGORIES.map((cat, i) => (
                <div key={cat.name} className="flex items-center gap-6">
                  <div className="w-48 text-right font-medium text-gray-700 text-sm">
                    {cat.name}
                  </div>
                  <div className="flex-1 h-5 bg-gray-100 rounded-full overflow-hidden relative">
                    <motion.div 
                      className="absolute top-0 left-0 bottom-0 rounded-full"
                      style={{ backgroundColor: cat.color }}
                      initial={{ width: 0 }}
                      animate={phase >= 3 ? { width: `${cat.score}%` } : { width: 0 }}
                      transition={{ duration: 1, ease: "easeOut", delay: i * 0.1 }}
                    />
                  </div>
                  <div className="w-12 font-bold" style={{ color: cat.color }}>
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={phase >= 3 ? { opacity: 1 } : { opacity: 0 }}
                      transition={{ delay: i * 0.1 + 0.5 }}
                    >
                      {cat.score}
                    </motion.span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </motion.div>
  );
}
