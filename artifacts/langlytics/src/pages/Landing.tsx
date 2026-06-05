import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useListExamples } from "@workspace/api-client-react";
import ExampleCard from "@/components/ExampleCard";

const STATS = [
  { value: "7,000+", label: "Languages spoken worldwide" },
  { value: "~300", label: "With any digital NLP tooling" },
  { value: "<50", label: "Supported by major AI systems" },
  { value: "5 tiers", label: "Of digital inclusion we measure" },
];

export default function Landing() {
  const [, navigate] = useLocation();
  const { data: examples, isLoading } = useListExamples();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-primary text-lg tracking-tight">Langlytics</span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono">beta</span>
          </div>
          <button
            onClick={() => navigate("/diagnose")}
            className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
          >
            Run Diagnostic
          </button>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            Stanford AI Lab — Digital Inclusion Research
          </div>
          <h1 className="text-5xl font-bold tracking-tight text-foreground leading-[1.08] mb-5">
            How digitally included
            <br />
            <span className="text-primary">is your language?</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-xl">
            Langlytics measures the digital infrastructure gap for any language — from Unicode encoding and font support to machine translation, speech recognition, and LLM representation. Get a scored analysis in seconds.
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/diagnose")}
              className="bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-primary/20"
            >
              Run a Diagnostic
            </button>
            <a
              href="#examples"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
            >
              See examples below
            </a>
          </div>
        </motion.div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-border/60 bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="text-center"
            >
              <p className="text-2xl font-bold text-primary tabular-nums">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* What we measure */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-2">Seven dimensions of digital inclusion</h2>
          <p className="text-muted-foreground">
            Each language is scored across the full technology stack — from script encoding to AI model representation.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: "⟨U⟩", label: "Unicode / Script Support", desc: "Codepoint coverage, bidirectionality, combining marks" },
            { icon: "Aa", label: "Font & Rendering", desc: "Quality fonts, cross-platform display, web font availability" },
            { icon: "⌨", label: "Keyboard & Input", desc: "Default OS layouts, IMEs, mobile input methods" },
            { icon: "◉", label: "Web & Corpus Presence", desc: "Wikipedia size, CommonCrawl representation, NLP datasets" },
            { icon: "⇄", label: "Machine Translation", desc: "MT system coverage, translation quality, parallel data" },
            { icon: "◎", label: "Speech Recognition & TTS", desc: "ASR accuracy, TTS availability, voice dataset size" },
            { icon: "≋", label: "LLM & Tokenizer Support", desc: "Foundation model training data, tokenizer efficiency" },
            { icon: "→", label: "Gap Roadmap", desc: "Prioritized intervention steps to improve digital inclusion" },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="rounded-xl border border-border bg-card p-4"
            >
              <span className="text-xl font-mono text-primary mb-2 block">{item.icon}</span>
              <p className="text-sm font-semibold text-foreground mb-1">{item.label}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Example language comparison */}
      <section id="examples" className="max-w-6xl mx-auto px-6 pb-16">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">Language comparison examples</h2>
          <p className="text-muted-foreground">
            Click any language to explore its full diagnostic report — from Unicode support to LLM representation.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-4 h-48 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(examples ?? []).map((ex, i) => (
              <ExampleCard key={ex.id} profile={ex as any} index={i} />
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="border-t border-border/60 bg-primary/5">
        <div className="max-w-6xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-3">
            Analyze any language
          </h2>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
            Enter a language name and optional script or sample text to generate a full digital inclusion diagnostic report.
          </p>
          <button
            onClick={() => navigate("/diagnose")}
            className="bg-primary text-primary-foreground font-semibold px-8 py-3 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25"
          >
            Run Your Diagnostic
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Langlytics — Digital Inclusion Diagnostic Tool</span>
          <span>Diagnostic data is generated from research heuristics and mock models. Not affiliated with Ethnologue, Unicode Consortium, or Stanford University.</span>
        </div>
      </footer>
    </div>
  );
}
