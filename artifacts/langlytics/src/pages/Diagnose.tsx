import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { useDiagnoseLanguage, useListExamples } from "@workspace/api-client-react";
import ExampleCard from "@/components/ExampleCard";

export default function Diagnose() {
  const [, navigate] = useLocation();
  const [language, setLanguage] = useState("");
  const [script, setScript] = useState("");
  const [sampleText, setSampleText] = useState("");
  const [error, setError] = useState("");

  // Mutation for submitting a diagnosis
  const mutation = useDiagnoseLanguage({
    mutation: {
      onSuccess: (result) => {
        sessionStorage.setItem("langlytics_result", JSON.stringify(result));
        navigate("/results");
      },
      onError: () => {
        setError("Something went wrong. Please try again.");
      },
    },
  });

  const { data: examples, isLoading: examplesLoading } = useListExamples();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!language.trim()) {
      setError("Please enter a language name.");
      return;
    }
    setError("");
    mutation.mutate({
      data: {
        language: language.trim(),
        script: script.trim() || null,
        sampleText: sampleText.trim() || null,
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/60 bg-background/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 group"
          >
            <span className="font-bold text-primary text-lg tracking-tight group-hover:opacity-80 transition-opacity">
              Langlytics
            </span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono">beta</span>
          </button>
          <span className="text-sm text-muted-foreground">Run Diagnostic</span>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Left: Form */}
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="lg:col-span-2"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
              Language Diagnostic
            </h1>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Enter a language name to generate a digital inclusion report. Add the script name or sample text to improve accuracy.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Language name <span className="text-primary">*</span>
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => { setLanguage(e.target.value); setError(""); }}
                placeholder="e.g. Yoruba, Inuktitut, Sindhi..."
                className="w-full rounded-lg border border-input bg-card text-foreground px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                disabled={mutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Script / writing system
                <span className="text-muted-foreground font-normal ml-1">(optional)</span>
              </label>
              <input
                type="text"
                value={script}
                onChange={(e) => setScript(e.target.value)}
                placeholder="e.g. Latin, Arabic, Devanagari, Cyrillic..."
                className="w-full rounded-lg border border-input bg-card text-foreground px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all"
                disabled={mutation.isPending}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-1.5">
                Sample text
                <span className="text-muted-foreground font-normal ml-1">(optional)</span>
              </label>
              <textarea
                value={sampleText}
                onChange={(e) => setSampleText(e.target.value)}
                placeholder="Paste a short passage in the target language to aid analysis..."
                rows={4}
                className="w-full rounded-lg border border-input bg-card text-foreground px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-all resize-none"
                disabled={mutation.isPending}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {/* TODO: Future API call — analyze tokenization quality of sample text */}
                In future versions, sample text will be analyzed for tokenization efficiency and script detection.
              </p>
            </div>

            {error && (
              <p className="text-sm text-destructive font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending || !language.trim()}
              className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2"
            >
              {mutation.isPending ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing infrastructure...
                </>
              ) : (
                "Generate Diagnostic Report"
              )}
            </button>
          </form>

          {/* Info box */}
          <div className="mt-8 rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs font-semibold text-foreground mb-2">How it works</p>
            <ul className="space-y-1.5">
              {[
                "Scores 7 dimensions of digital infrastructure support",
                "Identifies critical gaps blocking NLP development",
                "Generates a phased roadmap for digital inclusion",
                "Compares against global benchmark languages",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-muted-foreground">
                  <span className="text-primary mt-0.5">·</span>
                  {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border">
              {/* TODO: Replace mock engine with real API integrations (Unicode CLDR, OPUS, CommonCrawl stats) */}
              Currently using a research-grade heuristic model. Real-time API integrations planned for v2.
            </p>
          </div>
        </motion.div>

        {/* Right: Examples */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-3"
        >
          <div className="mb-5">
            <h2 className="text-lg font-bold text-foreground mb-1">
              Or explore a pre-built example
            </h2>
            <p className="text-sm text-muted-foreground">
              Click any language to load its full analysis instantly.
            </p>
          </div>

          {examplesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-xl border border-border bg-card h-40 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(examples ?? []).map((ex, i) => (
                <ExampleCard key={ex.id} profile={ex as any} index={i} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
