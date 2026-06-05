import { motion } from "framer-motion";
import { STATUS_BG, STATUS_BAR, STATUS_COLORS, type CategoryScore } from "@/lib/diagnosticTypes";

interface CategoryCardProps {
  category: CategoryScore;
  index?: number;
}

const CATEGORY_ICONS: Record<string, string> = {
  unicode: "⟨U⟩",
  font: "Aa",
  keyboard: "⌨",
  corpus: "◉",
  translation: "⇄",
  speech: "◎",
  llm: "≋",
};

export default function CategoryCard({ category, index = 0 }: CategoryCardProps) {
  const pct = (category.score / category.maxScore) * 100;
  const statusLabel = {
    critical: "Critical",
    limited: "Limited",
    partial: "Partial",
    good: "Good",
    excellent: "Excellent",
  }[category.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.06, ease: "easeOut" }}
      className={`rounded-xl border p-4 flex flex-col gap-3 ${STATUS_BG[category.status]}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-mono font-bold w-8 text-center opacity-60 select-none">
            {CATEGORY_ICONS[category.category] ?? "·"}
          </span>
          <span className="text-sm font-semibold text-foreground leading-tight">
            {category.label}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`text-xs font-bold ${STATUS_COLORS[category.status]}`}>
            {statusLabel}
          </span>
          <span className={`text-xs font-semibold tabular-nums ${STATUS_COLORS[category.status]}`}>
            {category.score}/{category.maxScore}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-foreground/10 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${STATUS_BAR[category.status]}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay: index * 0.06 + 0.2, ease: "easeOut" }}
        />
      </div>

      {/* Explanation */}
      <p className="text-xs text-muted-foreground leading-relaxed">
        {category.explanation}
      </p>

      {(category.evidenceType || category.nextImprovement) && (
        <div className="pt-3 border-t border-foreground/10 space-y-2">
          {category.evidenceType && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Evidence</span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-background/70 border border-foreground/10 text-foreground capitalize">
                {category.evidenceType}
              </span>
            </div>
          )}
          {category.nextImprovement && (
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">Next:</span> {category.nextImprovement}
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
