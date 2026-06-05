export type ScoreStatus = "critical" | "limited" | "partial" | "good" | "excellent";
export type Tier = "tier1" | "tier2" | "tier3" | "tier4" | "tier5";
export type Severity = "low" | "medium" | "high" | "critical";
export type Effort = "low" | "medium" | "high";

export type EvidenceType = "live check" | "estimated" | "mock database";

export interface CategoryScore {
  category: string;
  label: string;
  score: number;
  maxScore: number;
  explanation: string;
  status: ScoreStatus;
  evidenceType?: EvidenceType;
  nextImprovement?: string;
}

export interface GapItem {
  area: string;
  description: string;
  severity: Severity;
}

export interface RoadmapStep {
  phase: number;
  title: string;
  description: string;
  timeframe: string;
  effort: Effort;
}

export interface TokenizerAnalysis {
  characterCount: number;
  wordCount: number;
  estimatedTokenCount: number;
  tokensPerWord: number;
  efficiency: "High" | "Medium" | "Low";
  baselineEnglishTokensPerWord: number;
  baselineFrenchTokensPerWord: number;
  comparisonNote: string;
}

export interface ScriptDiagnostic {
  detectedScript: string;
  unicodeBlock: string;
  confidence: number;
  supportStatus: "Strong" | "Partial" | "Emerging" | "Unknown";
  note: string;
}

export interface DiagnosticResult {
  language: string;
  script: string | null;
  sampleText: string | null;
  overallScore: number;
  tier: Tier;
  tierLabel: string;
  summary: string;
  categoryScores: CategoryScore[];
  gaps: GapItem[];
  roadmap: RoadmapStep[];
  tokenizerAnalysis?: TokenizerAnalysis | null;
  scriptDiagnostic?: ScriptDiagnostic | null;
  methodologyNote?: string;
  analyzedAt: string;
}

export interface ExampleProfile {
  id: string;
  language: string;
  script: string;
  overallScore: number;
  tier: Tier;
  tierLabel: string;
  description: string;
  region: string;
}

export const STATUS_COLORS: Record<ScoreStatus, string> = {
  critical: "text-red-600 dark:text-red-400",
  limited: "text-orange-500 dark:text-orange-400",
  partial: "text-amber-500 dark:text-amber-400",
  good: "text-teal-600 dark:text-teal-400",
  excellent: "text-emerald-600 dark:text-emerald-400",
};

export const STATUS_BG: Record<ScoreStatus, string> = {
  critical: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800",
  limited: "bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800",
  partial: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
  good: "bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800",
  excellent: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800",
};

export const STATUS_BAR: Record<ScoreStatus, string> = {
  critical: "bg-red-500",
  limited: "bg-orange-500",
  partial: "bg-amber-500",
  good: "bg-teal-500",
  excellent: "bg-emerald-500",
};

export const SEVERITY_COLORS: Record<Severity, string> = {
  low: "text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-800",
  medium: "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800",
  high: "text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 border-orange-200 dark:border-orange-800",
  critical: "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800",
};

export const EFFORT_COLORS: Record<Effort, string> = {
  low: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30",
  medium: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30",
  high: "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/30",
};

export const TIER_COLORS: Record<Tier, string> = {
  tier1: "text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800",
  tier2: "text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800",
  tier3: "text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800",
  tier4: "text-orange-700 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800",
  tier5: "text-red-700 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800",
};

export const SCORE_TO_STATUS = (score: number, max: number): ScoreStatus => {
  const pct = score / max;
  if (pct <= 0.25) return "critical";
  if (pct <= 0.45) return "limited";
  if (pct <= 0.65) return "partial";
  if (pct <= 0.85) return "good";
  return "excellent";
};

export const OVERALL_GRADIENT = (score: number): string => {
  if (score >= 80) return "#10b981"; // emerald
  if (score >= 60) return "#14b8a6"; // teal
  if (score >= 40) return "#f59e0b"; // amber
  if (score >= 20) return "#f97316"; // orange
  return "#ef4444"; // red
};
