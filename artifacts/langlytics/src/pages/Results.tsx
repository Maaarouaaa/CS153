import { useEffect, useState, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  LabelList,
} from "recharts";
import ScoreGauge from "@/components/ScoreGauge";
import CategoryCard from "@/components/CategoryCard";
import {
  SEVERITY_COLORS,
  EFFORT_COLORS,
  OVERALL_GRADIENT,
  type DiagnosticResult,
  type Severity,
  type Effort,
  type ScoreStatus,
} from "@/lib/diagnosticTypes";

// ─── Tokenizer efficiency heuristic ──────────────────────────────────────────
// Structured so a real tokenizer library (tiktoken, sentencepiece, etc.) can be
// swapped in later by replacing just this function's internals.

function analyzeTokenizerEfficiency(text: string, detectedScript?: string) {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const scriptMultiplier: Record<string, number> = {
    Latin: 1.12,
    Arabic: 1.55,
    Tifinagh: 2.55,
    Cherokee: 1.95,
    "Canadian Aboriginal Syllabics": 2.15,
    Unknown: 1.75,
  };

  let script = detectedScript ?? "Unknown";
  if (!detectedScript) {
    if (/[\u2D30-\u2D7F]/.test(trimmed)) script = "Tifinagh";
    else if (/[\u0600-\u06FF]/.test(trimmed)) script = "Arabic";
    else if (/[\u13A0-\u13FF\uAB70-\uABBF]/.test(trimmed)) script = "Cherokee";
    else if (/[a-zA-Z\u00C0-\u024F]/.test(trimmed)) script = "Latin";
  }

  const characterCount = [...trimmed].filter((ch) => !/\s/.test(ch)).length;
  const wordCount = Math.max(1, trimmed.split(/\s+/).filter(Boolean).length);
  const multiplier = scriptMultiplier[script] ?? 1.75;
  const roughByChars = Math.ceil(characterCount / 4);
  const roughByWords = Math.ceil(wordCount * multiplier);
  const estimatedTokenCount = Math.max(1, Math.round((roughByChars + roughByWords) / 2));
  const tokensPerWord = Number((estimatedTokenCount / wordCount).toFixed(2));
  const efficiency: "High" | "Medium" | "Low" =
    tokensPerWord <= 1.4 ? "High" : tokensPerWord <= 2.1 ? "Medium" : "Low";

  return { characterCount, wordCount, estimatedTokenCount, tokensPerWord, efficiency, script };
}

// ─── Inclusion report builder ─────────────────────────────────────────────────

function buildInclusionReport(result: DiagnosticResult): string {
  const timestamp = new Date().toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });

  const sorted = [...result.categoryScores].sort(
    (a, b) => b.score / b.maxScore - a.score / a.maxScore
  );
  const top3 = sorted.slice(0, 3);
  const bottom3 = sorted.slice(-3);

  const immediate = result.roadmap.filter((s) => s.phase === 1);
  const medium = result.roadmap.filter((s) => s.phase === 2 || s.phase === 3);
  const longterm = result.roadmap.filter((s) => s.phase > 3);

  const impactParagraph =
    result.overallScore >= 70
      ? `${result.language} has meaningful digital infrastructure, but gaps in ${bottom3
          .map((c) => c.label)
          .join(", ")} limit full participation in the AI era. With targeted investment, speakers of ${result.language} can achieve infrastructure parity within a generation. Organizations working on language technology, education, or digital access can use this report to prioritize funding and partnership opportunities.`
      : result.overallScore >= 40
      ? `${result.language} sits in a critical window: some infrastructure exists, but without coordinated action, the language risks being permanently left behind as AI becomes the dominant interface for education, commerce, and governance. Every year of delay widens the gap. This report is intended to support advocacy, grant applications, and community-led language technology initiatives.`
      : `${result.language} speakers face acute digital exclusion. The absence of basic infrastructure — corpora, NLP tooling, AI representation — is not a technical inevitability but the result of chronic underinvestment. Advocacy, community-led data collection, and institutional commitment can change this trajectory. This report can be shared with governments, universities, technology organizations, and digital rights groups as evidence of the scale of intervention needed.`;

  const div = "━".repeat(54);

  const lines: (string | null)[] = [
    `LANGLYTICS — DIGITAL INCLUSION DIAGNOSTIC REPORT`,
    `Generated: ${timestamp}`,
    div,
    ``,
    `LANGUAGE:  ${result.language}`,
    result.script ? `SCRIPT:    ${result.script}` : null,
    `SCORE:     ${result.overallScore}/100`,
    `TIER:      ${result.tierLabel}`,
    ``,
    div,
    `CATEGORY SCORES`,
    div,
    ``,
    `Strongest areas:`,
    ...top3.map(
      (c) =>
        `  ✓ ${c.label}: ${c.score}/${c.maxScore} (${Math.round((c.score / c.maxScore) * 100)}%) — ${c.status.toUpperCase()}`
    ),
    ``,
    `Weakest areas:`,
    ...bottom3.map(
      (c) =>
        `  ✗ ${c.label}: ${c.score}/${c.maxScore} (${Math.round((c.score / c.maxScore) * 100)}%) — ${c.status.toUpperCase()}`
    ),
    ``,
    div,
    `TOKENIZER EFFICIENCY  [Early diagnostic estimate]`,
    div,
    ``,
    result.tokenizerAnalysis
      ? [
          `Efficiency rating:        ${result.tokenizerAnalysis.efficiency}`,
          `Estimated tokens per word: ${result.tokenizerAnalysis.tokensPerWord}`,
          `English baseline:          ${result.tokenizerAnalysis.baselineEnglishTokensPerWord} tokens/word`,
          `French baseline:           ${result.tokenizerAnalysis.baselineFrenchTokensPerWord} tokens/word`,
          ``,
          result.tokenizerAnalysis.comparisonNote,
          ``,
          `Why it matters:`,
          `  Tokenizer efficiency measures how many tokens a language requires per word`,
          `  in general-purpose AI tokenizers (GPT, LLaMA, etc.). High token-per-word`,
          `  ratios increase API costs and reduce usable context for speakers — a form`,
          `  of structural AI exclusion that is largely invisible but measurable.`,
        ].join("\n")
      : `  No sample text was submitted. Provide sample text during analysis for`,
    result.tokenizerAnalysis ? null : `  live tokenizer efficiency data.`,
    ``,
    div,
    `SCRIPT / UNICODE SUMMARY`,
    div,
    ``,
    result.scriptDiagnostic
      ? [
          `Detected script: ${result.scriptDiagnostic.detectedScript} (${result.scriptDiagnostic.confidence}% confidence)`,
          `Unicode block:   ${result.scriptDiagnostic.unicodeBlock}`,
          `Support status:  ${result.scriptDiagnostic.supportStatus}`,
          ``,
          result.scriptDiagnostic.note,
        ].join("\n")
      : `  No script diagnostic available.`,
    ``,
    div,
    `KEY INFRASTRUCTURE GAPS`,
    div,
    ``,
    result.gaps.length > 0
      ? result.gaps
          .slice()
          .sort((a, b) => {
            const o: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
            return (o[a.severity] ?? 3) - (o[b.severity] ?? 3);
          })
          .map((g) => `  [${g.severity.toUpperCase()}] ${g.area}\n  ${g.description}`)
          .join("\n\n")
      : `  No critical gaps identified.`,
    ``,
    div,
    `PRIORITIZED ROADMAP`,
    div,
    ``,
    `1. Immediate fixes:`,
    ...(immediate.length > 0
      ? immediate.map((s) => `   • ${s.title} (${s.timeframe})\n     ${s.description}`)
      : [`   • None identified at this tier`]),
    ``,
    `2. Medium-term infrastructure:`,
    ...(medium.length > 0
      ? medium.map((s) => `   • ${s.title} (${s.timeframe})\n     ${s.description}`)
      : [`   • None identified`]),
    ``,
    `3. Long-term AI readiness:`,
    ...(longterm.length > 0
      ? longterm.map((s) => `   • ${s.title} (${s.timeframe})\n     ${s.description}`)
      : [`   • None identified`]),
    ``,
    div,
    `WHY THIS MATTERS`,
    div,
    ``,
    impactParagraph,
    ``,
    div,
    ``,
    `This report was generated by Langlytics, an AI-powered digital inclusion`,
    `diagnostic tool for underserved languages. Data combines live analysis`,
    `(script detection, tokenizer estimation) with documented heuristic profiles.`,
    `All scores are diagnostic estimates intended to support advocacy, research,`,
    `and community-driven language technology development.`,
    ``,
    `Langlytics — https://langlytics.replit.app`,
  ];

  return lines.filter((l) => l !== null).join("\n");
}

// ─── Report Modal ─────────────────────────────────────────────────────────────

function ReportModal({
  report,
  language,
  onClose,
}: {
  report: string;
  language: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    await navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [report]);

  const handleDownload = useCallback(() => {
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `langlytics-${language.toLowerCase().replace(/\s+/g, "-")}-report.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [report, language]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.22 }}
        className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-2xl max-h-[88vh] flex flex-col"
      >
        {/* Modal header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border shrink-0">
          <div>
            <p className="text-xs font-mono text-muted-foreground">Langlytics</p>
            <p className="text-base font-bold text-foreground">Language Inclusion Report</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted transition-colors"
            >
              {copied ? (
                <>
                  <svg className="w-3.5 h-3.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  Copied!
                </>
              ) : (
                <>
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy Report
                </>
              )}
            </button>
            <button
              onClick={handleDownload}
              className="flex items-center gap-1.5 text-sm font-semibold px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download .txt
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Report content */}
        <div className="flex-1 overflow-y-auto p-6">
          <pre className="text-xs font-mono text-foreground leading-relaxed whitespace-pre-wrap break-words">
            {report}
          </pre>
        </div>

        {/* Footer note */}
        <div className="px-6 py-3 border-t border-border bg-muted/30 rounded-b-2xl shrink-0">
          <p className="text-xs text-muted-foreground">
            This report is intended for advocacy, research, and community use. Scores are diagnostic estimates — not certified assessments.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Prose narrative generator ──────────────────────────────────────────────

function buildNarrative(result: DiagnosticResult): {
  strengths: string;
  gaps: string;
  context: string;
} {
  const sorted = [...result.categoryScores].sort(
    (a, b) => b.score / b.maxScore - a.score / a.maxScore
  );
  const top = sorted.slice(0, 3);
  const bottom = sorted
    .slice(-3)
    .filter(
      (c) =>
        c.status === "critical" || c.status === "limited" || c.status === "partial"
    );
  const criticalGaps = result.gaps.filter((g) => g.severity === "critical");
  const highGaps = result.gaps.filter((g) => g.severity === "high");

  const topStrengthsText = top
    .map((c) => {
      const pct = Math.round((c.score / c.maxScore) * 100);
      return `${c.label} (${pct}%)`;
    })
    .join(", ");

  let strengths = "";
  if (top[0]?.status === "excellent" || top[0]?.status === "good") {
    strengths = `${result.language}'s strongest digital infrastructure is in ${topStrengthsText}. `;
    if (top[0].status === "excellent") {
      strengths += `These areas reflect mature, well-maintained technology stacks that support everyday digital use — speakers encounter few barriers in these domains. `;
    } else {
      strengths += `These areas show meaningful progress, though there is still room for improvement before reaching the level of parity enjoyed by the world's most digitally supported languages. `;
    }
  } else {
    strengths = `Even ${result.language}'s strongest categories — ${topStrengthsText} — fall short of the infrastructure available to better-supported languages. `;
    strengths += `These represent the best starting points for building digital tools, but significant work remains across the board. `;
  }

  let gapsText = "";
  if (criticalGaps.length > 0) {
    gapsText = `The most urgent gaps are: ${criticalGaps.map((g) => g.area).join(", ")}. `;
    gapsText += `These are foundational blockers — without them, higher-level NLP tools like machine translation and speech recognition cannot be built reliably. `;
  } else if (bottom.length > 0) {
    const bottomNames = bottom.map((c) => c.label).join(", ");
    gapsText = `The weakest infrastructure layers are ${bottomNames}. `;
    gapsText += `These categories constrain the language's ability to participate fully in the AI era — low corpus coverage in particular makes it difficult to train or fine-tune any statistical or neural NLP models. `;
  } else {
    gapsText = `No critical infrastructure gaps were identified. The existing gaps are mostly refinements — improving quality, expanding dialect coverage, and increasing domain-specific tooling. `;
  }
  if (highGaps.length > 0) {
    gapsText += `High-priority gaps include ${highGaps
      .slice(0, 2)
      .map((g) => g.area)
      .join(" and ")}, which will need sustained institutional attention to address.`;
  }

  const tierDescriptions: Record<string, string> = {
    tier1: `${result.language} sits at the top tier of digital inclusion — a position shared by only a handful of languages in the world, primarily those with large speaker populations and strong government or corporate backing. The path forward is about refinement and ensuring regional variants are equally well served.`,
    tier2: `${result.language} is well-supported relative to the global average. Most speakers can access digital tools in their language. The remaining gaps are real but tractable — targeted investment in the weakest categories would meaningfully close the distance to Tier 1.`,
    tier3: `${result.language} has crossed important early thresholds — Unicode is handled, basic fonts exist, and some NLP tools are emerging. But the language remains in a fragile state: most of the AI tooling that speakers of Tier 1 languages take for granted simply does not exist yet. This is a critical window for investment.`,
    tier4: `${result.language} is critically underserved. Speakers face real digital exclusion — the infrastructure that most internet users never think about (text rendering, search, translation, voice interfaces) is either absent or so low-quality as to be unusable. Without coordinated intervention by community groups, governments, and technology organizations, the digital gap will widen as AI becomes more central to everyday life.`,
    tier5: `${result.language} is effectively digitally absent. There is almost no technology infrastructure for speakers of this language. This represents one of the most acute forms of digital exclusion — a complete absence from the systems that increasingly mediate education, governance, commerce, and communication.`,
  };

  const context =
    tierDescriptions[result.tier] ??
    `${result.language} has a digital inclusion score of ${result.overallScore}/100.`;

  return { strengths, gaps: gapsText, context };
}

// ─── Custom bar chart tooltip ────────────────────────────────────────────────

function CustomBarTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg text-xs"
      style={{ minWidth: 180 }}
    >
      <p className="font-semibold text-foreground mb-1">{d.fullLabel}</p>
      <p className="text-muted-foreground">
        Score:{" "}
        <span className="font-bold text-foreground">
          {d.score}/{d.maxScore}
        </span>
      </p>
      <p style={{ color: d.color }} className="font-semibold capitalize mt-0.5">
        {d.statusLabel}
      </p>
    </div>
  );
}

// ─── Roadmap Timeline ────────────────────────────────────────────────────────

const EFFORT_RING: Record<Effort, string> = {
  low: "border-emerald-400 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300",
  medium:
    "border-amber-400 dark:border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300",
  high: "border-red-400 dark:border-red-500 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300",
};

const EFFORT_CONNECTOR: Record<Effort, string> = {
  low: "bg-emerald-200 dark:bg-emerald-800",
  medium: "bg-amber-200 dark:bg-amber-800",
  high: "bg-red-200 dark:bg-red-800",
};

interface RoadmapTimelineProps {
  steps: DiagnosticResult["roadmap"];
}

function RoadmapTimeline({ steps }: RoadmapTimelineProps) {
  if (!steps.length) return null;
  return (
    <div className="relative">
      {steps.map((step, i) => {
        const effort = step.effort as Effort;
        const isLast = i === steps.length - 1;
        return (
          <motion.div
            key={step.phase}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, duration: 0.35 }}
            className="flex gap-5"
          >
            <div className="flex flex-col items-center shrink-0">
              <div
                className={`w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm shrink-0 ${EFFORT_RING[effort]}`}
              >
                {step.phase}
              </div>
              {!isLast && (
                <div
                  className={`w-0.5 flex-1 min-h-6 mt-1 mb-1 rounded-full ${EFFORT_CONNECTOR[effort]}`}
                />
              )}
            </div>
            <div className={`flex-1 min-w-0 ${!isLast ? "pb-6" : "pb-0"}`}>
              <div className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
                  <p className="text-sm font-bold text-foreground leading-snug">
                    {step.title}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-muted-foreground font-mono">
                      {step.timeframe}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full ${EFFORT_COLORS[effort]}`}
                    >
                      {effort} effort
                    </span>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

// ─── Evidence badge ───────────────────────────────────────────────────────────

function EvidenceBadge({ type }: { type: "live check" | "estimated" | "mock database" }) {
  const styles: Record<string, string> = {
    "live check": "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    estimated: "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    "mock database": "bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800",
  };
  const icons: Record<string, string> = {
    "live check": "●",
    estimated: "◐",
    "mock database": "○",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${styles[type]}`}
    >
      <span className="text-[8px]">{icons[type]}</span>
      {type}
    </span>
  );
}

// ─── Tokenizer comparison bar chart tooltip ───────────────────────────────────

function TokenizerBarTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-foreground mb-0.5">{d.name}</p>
      <p className="text-muted-foreground">
        <span className="font-bold text-foreground">{d.value}</span> tokens/word
      </p>
    </div>
  );
}

// ─── Main Results page ───────────────────────────────────────────────────────

export default function Results() {
  const [, navigate] = useLocation();
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [customText, setCustomText] = useState("");
  const [customAnalysis, setCustomAnalysis] = useState<ReturnType<typeof analyzeTokenizerEfficiency> | null>(null);
  const [customAnalyzed, setCustomAnalyzed] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("langlytics_result");
    if (stored) {
      try {
        setResult(JSON.parse(stored));
      } catch {
        navigate("/diagnose");
      }
    } else {
      navigate("/diagnose");
    }
  }, [navigate]);

  const handleCustomAnalyze = useCallback(() => {
    if (!customText.trim() || !result) return;
    const detected = result.scriptDiagnostic?.detectedScript;
    const analysis = analyzeTokenizerEfficiency(customText, detected);
    setCustomAnalysis(analysis);
    setCustomAnalyzed(true);
  }, [customText, result]);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">Loading results...</p>
        </div>
      </div>
    );
  }

  const narrative = buildNarrative(result);
  const report = buildInclusionReport(result);

  const analyzedDate = new Date(result.analyzedAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const STATUS_HEX: Record<ScoreStatus, string> = {
    critical: "#ef4444",
    limited: "#f97316",
    partial: "#f59e0b",
    good: "#14b8a6",
    excellent: "#10b981",
  };
  const STATUS_LABEL: Record<ScoreStatus, string> = {
    critical: "Critical",
    limited: "Limited",
    partial: "Partial",
    good: "Good",
    excellent: "Excellent",
  };

  const barData = result.categoryScores.map((c) => ({
    name: c.label
      .replace(" Support", "")
      .replace(" Recognition & TTS", " & TTS"),
    fullLabel: c.label,
    score: c.score,
    maxScore: c.maxScore,
    pct: Math.round((c.score / c.maxScore) * 100),
    color: STATUS_HEX[c.status as ScoreStatus],
    statusLabel: STATUS_LABEL[c.status as ScoreStatus],
  }));

  const radarData = result.categoryScores.map((c) => ({
    subject: c.label.split(/[\s/]/)[0],
    fullLabel: c.label,
    score: Math.round((c.score / c.maxScore) * 100),
    fullMark: 100,
  }));

  const benchmarkData = radarData.map((d) => ({ ...d, benchmark: 100 }));
  const overallColor = OVERALL_GRADIENT(result.overallScore);

  // Active analysis: use custom if available, otherwise use result's
  const activeAnalysis = customAnalyzed && customAnalysis ? customAnalysis : null;
  const displayAnalysis = result.tokenizerAnalysis;

  // Comparison chart data
  const englishBaseline = displayAnalysis?.baselineEnglishTokensPerWord ?? 1.15;
  const frenchBaseline = displayAnalysis?.baselineFrenchTokensPerWord ?? 1.25;
  const langTokensPerWord = activeAnalysis
    ? activeAnalysis.tokensPerWord
    : displayAnalysis?.tokensPerWord ?? null;

  const efficiencyRating = activeAnalysis
    ? activeAnalysis.efficiency
    : displayAnalysis?.efficiency ?? null;

  const EFFICIENCY_COLORS = {
    High: { bg: "bg-emerald-50 dark:bg-emerald-950/30", text: "text-emerald-700 dark:text-emerald-400", bar: "#10b981" },
    Medium: { bg: "bg-amber-50 dark:bg-amber-950/30", text: "text-amber-700 dark:text-amber-400", bar: "#f59e0b" },
    Low: { bg: "bg-red-50 dark:bg-red-950/30", text: "text-red-700 dark:text-red-400", bar: "#ef4444" },
  };
  const effStyle = efficiencyRating ? EFFICIENCY_COLORS[efficiencyRating] : null;

  const tokenizerCompareData = langTokensPerWord !== null
    ? [
        { name: result.language, value: langTokensPerWord, fill: effStyle?.bar ?? "#6366f1" },
        { name: "French", value: frenchBaseline, fill: "#6366f1" },
        { name: "English", value: englishBaseline, fill: "#8b5cf6" },
      ]
    : null;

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
            <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary font-mono">
              beta
            </span>
          </button>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-lg border border-border hover:bg-muted transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Generate Report
            </button>
            <button
              onClick={() => navigate("/diagnose")}
              className="text-sm font-semibold bg-primary text-primary-foreground px-4 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
            >
              Run Another
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* ── Report header ── */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 pb-6 border-b border-border"
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-xs font-mono text-muted-foreground mb-1">
                Digital Inclusion Report — {analyzedDate}
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-foreground">
                {result.language}
              </h1>
              {result.script && (
                <p className="text-sm text-muted-foreground mt-1">
                  Script:{" "}
                  <span className="font-medium text-foreground">
                    {result.script}
                  </span>
                </p>
              )}
            </div>
            <button
              onClick={() => navigate("/diagnose")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              ← Back to diagnostics
            </button>
          </div>
        </motion.div>

        {/* ── Score + Summary ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="rounded-2xl border border-border bg-card p-6 flex flex-col items-center justify-center"
          >
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Digital Inclusion Score
            </p>
            <ScoreGauge
              score={result.overallScore}
              tier={result.tier as any}
              tierLabel={result.tierLabel}
              size={180}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 flex flex-col gap-4"
          >
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Diagnostic Summary
            </p>

            <div className="flex gap-3">
              <div
                className="shrink-0 mt-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-emerald-400/60"
                style={{ backgroundColor: "#10b981" }}
              />
              <div>
                <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                  Strengths
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {narrative.strengths}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <div
                className="shrink-0 mt-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-red-400/60"
                style={{ backgroundColor: "#ef4444" }}
              />
              <div>
                <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-1">
                  Critical gaps
                </p>
                <p className="text-sm text-foreground leading-relaxed">
                  {narrative.gaps}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-border">
              <p className="text-xs text-muted-foreground leading-relaxed italic">
                {narrative.context}
              </p>
            </div>
          </motion.div>
        </div>

        {/* ── Tokenizer Efficiency Analysis ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.18 }}
          className="mb-8"
        >
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            {/* Section header */}
            <div className="px-6 pt-6 pb-4 border-b border-border">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    Tokenizer Efficiency Analysis
                  </p>
                  <h2 className="text-lg font-bold text-foreground">
                    How well do AI tokenizers handle {result.language}?
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <EvidenceBadge type="estimated" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2 leading-relaxed max-w-2xl">
                Tokenizer efficiency measures how many tokens a language requires per word in general-purpose
                AI tokenizers (GPT, LLaMA, etc.). High token-per-word ratios increase API costs and shrink
                usable context — a form of structural AI exclusion that is measurable but often invisible.
              </p>
            </div>

            <div className="p-6">
              {displayAnalysis || (customAnalyzed && customAnalysis) ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left: stat cards + efficiency rating */}
                  <div className="flex flex-col gap-4">
                    {/* Efficiency rating badge */}
                    {efficiencyRating && effStyle && (
                      <div className={`rounded-xl border p-4 ${effStyle.bg} border-border flex items-center justify-between`}>
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-0.5">
                            Tokenizer efficiency rating
                          </p>
                          <p className={`text-2xl font-bold ${effStyle.text}`}>
                            {efficiencyRating}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground mb-0.5">tokens / word</p>
                          <p className={`text-3xl font-bold tabular-nums ${effStyle.text}`}>
                            {langTokensPerWord}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Stat cards */}
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        ["Characters", customAnalyzed && customAnalysis ? customAnalysis.characterCount : displayAnalysis?.characterCount],
                        ["Words", customAnalyzed && customAnalysis ? customAnalysis.wordCount : displayAnalysis?.wordCount],
                        ["Est. tokens", customAnalyzed && customAnalysis ? customAnalysis.estimatedTokenCount : displayAnalysis?.estimatedTokenCount],
                        ["vs. English", englishBaseline + " baseline"],
                      ].map(([label, value]) => (
                        <div
                          key={label as string}
                          className="rounded-xl bg-muted/40 border border-border p-3"
                        >
                          <p className="text-xs text-muted-foreground mb-1">{label}</p>
                          <p className="text-lg font-bold text-foreground tabular-nums">{value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Comparison note */}
                    {displayAnalysis?.comparisonNote && !customAnalyzed && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {displayAnalysis.comparisonNote}
                      </p>
                    )}
                    {customAnalyzed && customAnalysis && (
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Custom sample analyzed. Detected script: <span className="font-semibold text-foreground">{customAnalysis.script}</span>.
                        {" "}{customAnalysis.efficiency === "Low"
                          ? "This text may be processed less efficiently by general-purpose LLM tokenizers, increasing cost and reducing context capacity."
                          : customAnalysis.efficiency === "Medium"
                          ? "Usable but imperfect tokenizer compatibility compared with higher-resource benchmark languages."
                          : "Close to high-resource-language efficiency for this sample."}
                      </p>
                    )}
                  </div>

                  {/* Right: comparison chart + custom text */}
                  <div className="flex flex-col gap-4">
                    {/* Bar chart: language vs English vs French */}
                    {tokenizerCompareData && (
                      <div className="rounded-xl border border-border bg-background/50 p-4">
                        <p className="text-xs font-semibold text-muted-foreground mb-3">
                          Tokens per word — comparison
                        </p>
                        <div className="h-36">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={tokenizerCompareData}
                              layout="vertical"
                              margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                              barCategoryGap="28%"
                            >
                              <XAxis
                                type="number"
                                domain={[0, Math.max(4, (langTokensPerWord ?? 0) + 0.5)]}
                                tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                                tickLine={false}
                                axisLine={false}
                                tickCount={5}
                              />
                              <YAxis
                                type="category"
                                dataKey="name"
                                width={80}
                                tick={{ fontSize: 11, fill: "hsl(var(--foreground))", fontWeight: 500 }}
                                tickLine={false}
                                axisLine={false}
                              />
                              <RechartsTooltip content={<TokenizerBarTooltip />} cursor={{ fill: "hsl(var(--muted) / 0.4)" }} />
                              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={16}>
                                {tokenizerCompareData.map((entry, index) => (
                                  <Cell key={index} fill={entry.fill} />
                                ))}
                                <LabelList
                                  dataKey="value"
                                  position="right"
                                  formatter={(v: number) => `${v}`}
                                  style={{ fontSize: 11, fontWeight: 700, fill: "hsl(var(--foreground))" }}
                                />
                              </Bar>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-2">
                          Lower is more efficient. English (1.15) and French (1.25) are high-resource baselines.
                        </p>
                      </div>
                    )}

                    {/* Custom text input */}
                    <div className="rounded-xl border border-border bg-background/50 p-4">
                      <p className="text-xs font-semibold text-muted-foreground mb-2">
                        Try your own sample text
                      </p>
                      <textarea
                        value={customText}
                        onChange={(e) => { setCustomText(e.target.value); setCustomAnalyzed(false); }}
                        placeholder={`Paste ${result.language} text here to re-analyze...`}
                        rows={3}
                        className="w-full text-sm rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                      />
                      <button
                        onClick={handleCustomAnalyze}
                        disabled={!customText.trim()}
                        className="mt-2 w-full text-sm font-semibold bg-primary text-primary-foreground py-1.5 rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                      >
                        Analyze Sample
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* No sample text was submitted */
                <div className="flex flex-col gap-4">
                  <div className="rounded-xl border border-dashed border-border bg-muted/20 p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-1">
                      No sample text was submitted with this diagnostic.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Paste {result.language} text below to run a tokenizer efficiency estimate.
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-background/50 p-4">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">
                      Try your own sample text
                    </p>
                    <textarea
                      value={customText}
                      onChange={(e) => { setCustomText(e.target.value); setCustomAnalyzed(false); }}
                      placeholder={`Paste ${result.language} text here...`}
                      rows={3}
                      className="w-full text-sm rounded-lg border border-border bg-card px-3 py-2 text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
                    />
                    {customAnalyzed && customAnalysis && (
                      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          ["Characters", customAnalysis.characterCount],
                          ["Words", customAnalysis.wordCount],
                          ["Est. tokens", customAnalysis.estimatedTokenCount],
                          ["Tokens/word", customAnalysis.tokensPerWord],
                        ].map(([label, value]) => (
                          <div key={label as string} className="rounded-lg bg-muted/40 border border-border p-2 text-center">
                            <p className="text-[10px] text-muted-foreground">{label}</p>
                            <p className="text-base font-bold text-foreground">{value}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {customAnalyzed && customAnalysis && (
                      <div className={`mt-3 rounded-lg border p-3 ${EFFICIENCY_COLORS[customAnalysis.efficiency].bg} border-border`}>
                        <p className={`text-sm font-bold ${EFFICIENCY_COLORS[customAnalysis.efficiency].text}`}>
                          {customAnalysis.efficiency} efficiency — {customAnalysis.tokensPerWord} tokens/word
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          English baseline: {englishBaseline} · French baseline: {frenchBaseline}
                        </p>
                      </div>
                    )}
                    <button
                      onClick={handleCustomAnalyze}
                      disabled={!customText.trim()}
                      className="mt-2 w-full text-sm font-semibold bg-primary text-primary-foreground py-1.5 rounded-lg hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
                    >
                      Analyze Sample
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* ── Script / Unicode check ── */}
        {result.scriptDiagnostic && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="mb-8"
          >
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                    Live Script / Unicode Check
                  </p>
                  <h2 className="text-2xl font-bold text-foreground">
                    {result.scriptDiagnostic.detectedScript}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <EvidenceBadge type="live check" />
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">
                    {result.scriptDiagnostic.confidence}% confidence
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-muted/40 border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Unicode block</p>
                  <p className="text-sm font-mono text-foreground">
                    {result.scriptDiagnostic.unicodeBlock}
                  </p>
                </div>
                <div className="rounded-xl bg-muted/40 border border-border p-3">
                  <p className="text-xs text-muted-foreground mb-1">Support status</p>
                  <p className="text-sm font-semibold text-foreground">
                    {result.scriptDiagnostic.supportStatus}
                  </p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                {result.scriptDiagnostic.note}
              </p>
            </div>
          </motion.div>
        )}

        {/* ── Visualizations: Radar + Bar chart ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.22 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8"
        >
          {/* Radar chart */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Category Radar
              </p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span
                    className="w-3 h-0.5 rounded"
                    style={{ backgroundColor: overallColor }}
                  />
                  {result.language}
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-0.5 rounded bg-muted-foreground/40" />
                  Max
                </span>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={benchmarkData} outerRadius="72%">
                  <PolarGrid stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))", fontWeight: 500 }}
                    tickLine={false}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fontSize: 9, fill: "hsl(var(--muted-foreground))" }}
                    tickCount={4}
                    axisLine={false}
                  />
                  <Radar
                    name="Max"
                    dataKey="benchmark"
                    stroke="hsl(var(--muted-foreground) / 0.3)"
                    fill="hsl(var(--muted-foreground))"
                    fillOpacity={0.04}
                    strokeWidth={1}
                    strokeDasharray="4 2"
                    dot={false}
                  />
                  <Radar
                    name={result.language}
                    dataKey="score"
                    stroke={overallColor}
                    fill={overallColor}
                    fillOpacity={0.2}
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: overallColor, strokeWidth: 0 }}
                  />
                  <RechartsTooltip
                    formatter={(val, name, props) => [
                      `${val}/100`,
                      props.payload?.fullLabel ?? name,
                    ]}
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Horizontal bar chart */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
              Score by Category
            </p>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={barData}
                  layout="vertical"
                  margin={{ top: 4, right: 48, left: 0, bottom: 4 }}
                  barCategoryGap="28%"
                >
                  <XAxis
                    type="number"
                    domain={[0, 15]}
                    tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                    tickLine={false}
                    axisLine={false}
                    tickCount={4}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={108}
                    tick={{ fontSize: 11, fill: "hsl(var(--foreground))", fontWeight: 500 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <RechartsTooltip
                    content={<CustomBarTooltip />}
                    cursor={{ fill: "hsl(var(--muted) / 0.4)" }}
                  />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]} maxBarSize={14}>
                    {barData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                    <LabelList
                      dataKey="pct"
                      position="right"
                      formatter={(v: number) => `${v}%`}
                      style={{ fontSize: 11, fontWeight: 600, fill: "hsl(var(--muted-foreground))" }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>

        {/* ── Category breakdown cards ── */}
        <div className="mb-8">
          <h2 className="text-base font-bold text-foreground mb-4">
            Category Breakdown
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {result.categoryScores.map((cat, i) => (
              <CategoryCard key={cat.category} category={cat} index={i} />
            ))}
          </div>
        </div>

        {/* ── What's missing ── */}
        {result.gaps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="mb-8"
          >
            <h2 className="text-base font-bold text-foreground mb-1">
              What infrastructure is missing?
            </h2>
            <p className="text-xs text-muted-foreground mb-4">
              Gaps ordered by severity — these are the blockers preventing{" "}
              {result.language} from advancing to the next tier.
            </p>
            <div className="space-y-2.5">
              {result.gaps
                .slice()
                .sort((a, b) => {
                  const order = { critical: 0, high: 1, medium: 2, low: 3 };
                  return (
                    order[a.severity as Severity] - order[b.severity as Severity]
                  );
                })
                .map((gap, i) => (
                  <motion.div
                    key={gap.area}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.3 }}
                    className={`rounded-xl border p-4 ${SEVERITY_COLORS[gap.severity as Severity]}`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${SEVERITY_COLORS[gap.severity as Severity]}`}
                      >
                        {gap.severity}
                      </span>
                      <p className="text-sm font-semibold">{gap.area}</p>
                    </div>
                    <p className="text-xs leading-relaxed opacity-80">
                      {gap.description}
                    </p>
                  </motion.div>
                ))}
            </div>
          </motion.div>
        )}

        {/* ── Roadmap Timeline ── */}
        {result.roadmap.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="mb-10"
          >
            <div className="mb-5">
              <h2 className="text-base font-bold text-foreground mb-1">
                Recommended Roadmap
              </h2>
              <p className="text-xs text-muted-foreground">
                A phased path toward digital inclusion — ordered by dependency and
                impact. Circle color indicates estimated effort level.
              </p>
              <div className="flex items-center gap-4 mt-2">
                {(["low", "medium", "high"] as Effort[]).map((e) => (
                  <span
                    key={e}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground"
                  >
                    <span
                      className={`w-3 h-3 rounded-full border-2 ${EFFORT_RING[e].split(" ").slice(0, 2).join(" ")}`}
                    />
                    {e} effort
                  </span>
                ))}
              </div>
            </div>
            <RoadmapTimeline steps={result.roadmap} />
          </motion.div>
        )}

        {/* No gaps/roadmap */}
        {result.gaps.length === 0 && result.roadmap.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 p-6 mb-10 text-center"
          >
            <p className="text-emerald-700 dark:text-emerald-400 font-semibold mb-1">
              Comprehensive digital support
            </p>
            <p className="text-sm text-emerald-600/80 dark:text-emerald-500/80">
              This language is well-supported across all digital infrastructure layers.
              No critical gaps identified.
            </p>
          </motion.div>
        )}

        {/* ── Methodology / transparency ── */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.34 }}
          className="rounded-2xl border border-border bg-card p-6 mb-10"
        >
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Methodology & Disclosure
            </p>
            <div className="flex items-center gap-2">
              <EvidenceBadge type="live check" />
              <EvidenceBadge type="estimated" />
              <EvidenceBadge type="mock database" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm font-bold text-foreground mb-1">
                What is real now?
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Script detection and tokenizer-efficiency estimates are computed live from the submitted sample text. Marked with <strong>Live check</strong>.
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-foreground mb-1">
                What is estimated?
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Corpus, speech, and translation scores use documented heuristic profiles derived from publicly known language support data. Marked with <strong>Estimated</strong>.
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-foreground mb-1">
                What comes next?
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Future versions can integrate CLDR, Common Voice, Wikipedia/Wikidata, OPUS, real tokenizer libraries (tiktoken, sentencepiece), and community-reviewed datasets.
              </p>
            </div>
          </div>
          {result.methodologyNote && (
            <p className="text-xs text-muted-foreground leading-relaxed mt-4 pt-4 border-t border-border">
              {result.methodologyNote}
            </p>
          )}
        </motion.div>

        {/* ── Bottom CTA ── */}
        <div className="border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-foreground">
              Analyze another language
            </p>
            <p className="text-xs text-muted-foreground">
              Compare digital inclusion across different languages and scripts
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowReport(true)}
              className="text-sm font-semibold px-5 py-2.5 rounded-xl border border-border hover:bg-muted transition-colors"
            >
              Generate Report
            </button>
            <button
              onClick={() => navigate("/diagnose")}
              className="bg-primary text-primary-foreground font-semibold px-6 py-2.5 rounded-xl hover:opacity-90 active:scale-[0.98] transition-all shadow-md shadow-primary/20"
            >
              Run Another Diagnostic
            </button>
          </div>
        </div>
      </div>

      {/* ── Report modal ── */}
      <AnimatePresence>
        {showReport && (
          <ReportModal
            report={report}
            language={result.language}
            onClose={() => setShowReport(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
