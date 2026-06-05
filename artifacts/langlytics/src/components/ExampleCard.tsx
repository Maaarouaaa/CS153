import { motion } from "framer-motion";
import { useLocation } from "wouter";
import { TIER_COLORS, OVERALL_GRADIENT, type ExampleProfile, type Tier } from "@/lib/diagnosticTypes";
import { useGetExample, getGetExampleQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

interface ExampleCardProps {
  profile: ExampleProfile;
  index?: number;
  onSelect?: (result: unknown) => void;
}

const TIER_SHORT: Record<string, string> = {
  tier1: "T1",
  tier2: "T2",
  tier3: "T3",
  tier4: "T4",
  tier5: "T5",
};

export default function ExampleCard({ profile, index = 0, onSelect }: ExampleCardProps) {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const color = OVERALL_GRADIENT(profile.overallScore);

  const handleClick = async () => {
    // Prefetch the full result
    await queryClient.prefetchQuery({
      queryKey: getGetExampleQueryKey(profile.id),
      queryFn: async () => {
        const res = await fetch(`/api/examples/${profile.id}`);
        return res.json();
      },
    });
    // Store selection and navigate
    const cached = queryClient.getQueryData(getGetExampleQueryKey(profile.id));
    if (cached) {
      sessionStorage.setItem("langlytics_result", JSON.stringify(cached));
      navigate("/results");
    }
  };

  return (
    <motion.button
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.07, ease: "easeOut" }}
      whileHover={{ y: -3, transition: { duration: 0.18 } }}
      onClick={handleClick}
      className="group text-left rounded-xl border border-border bg-card hover:border-primary/40 hover:shadow-md transition-all duration-200 p-4 cursor-pointer"
    >
      {/* Top row */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-muted-foreground">{profile.region}</span>
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${TIER_COLORS[profile.tier as Tier]}`}>
          {TIER_SHORT[profile.tier]}
        </span>
      </div>

      {/* Language name + script */}
      <div className="mb-1">
        <p className="font-bold text-base text-foreground group-hover:text-primary transition-colors">
          {profile.language}
        </p>
        <p className="text-xs text-muted-foreground">{profile.script}</p>
      </div>

      {/* Score bar */}
      <div className="mt-3 mb-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-muted-foreground">Digital Inclusion Score</span>
          <span className="text-sm font-bold tabular-nums" style={{ color }}>
            {profile.overallScore}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${profile.overallScore}%`,
              backgroundColor: color,
            }}
          />
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-muted-foreground leading-relaxed mt-3 line-clamp-2">
        {profile.description}
      </p>

      <div className="mt-3 text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">
        View full analysis →
      </div>
    </motion.button>
  );
}
