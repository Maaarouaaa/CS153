import { Router } from "express";
import { GetExampleParams } from "@workspace/api-zod";
import { buildResult, KNOWN_LANGUAGES } from "./diagnose";

const router = Router();

const EXAMPLE_META: Record<string, { language: string; script: string; description: string; region: string }> = {
  english: {
    language: "English",
    script: "Latin",
    description: "The dominant language of the internet, with unmatched digital infrastructure across all technology layers.",
    region: "Global",
  },
  french: {
    language: "French",
    script: "Latin (Extended)",
    description: "A widely-supported world language with strong institutional backing and broad NLP tool coverage.",
    region: "Europe / Global",
  },
  arabic: {
    language: "Arabic",
    script: "Arabic",
    description: "A major world script with complex rendering and rich dialectal variation. MSA is well-served; dialects lag significantly.",
    region: "Middle East & North Africa",
  },
  tamazight: {
    language: "Tamazight (Berber)",
    script: "Tifinagh",
    description: "An indigenous North African language with a revived ancient script. Severely underserved across all digital infrastructure layers.",
    region: "North Africa (Morocco, Algeria, Libya)",
  },
  quechua: {
    language: "Quechua",
    script: "Latin (Quechua orthography)",
    description: "The largest indigenous language of the Americas, spoken by 8–10 million people, with limited but growing digital presence.",
    region: "Andes (Peru, Bolivia, Ecuador)",
  },
  cherokee: {
    language: "Cherokee",
    script: "Cherokee Syllabary",
    description: "An indigenous North American language with a unique syllabary and one of the strongest indigenous digital revitalization efforts.",
    region: "Eastern United States (Cherokee Nation)",
  },
};

// GET /api/examples
router.get("/examples", (_req, res) => {
  const examples = Object.entries(EXAMPLE_META).map(([id, meta]) => {
    const profile = KNOWN_LANGUAGES[id];
    const result = buildResult(meta.language, meta.script, null, profile);
    return {
      id,
      language: meta.language,
      script: meta.script,
      overallScore: result.overallScore,
      tier: result.tier,
      tierLabel: result.tierLabel,
      description: meta.description,
      region: meta.region,
    };
  });
  res.json(examples);
});

// GET /api/examples/:id
router.get("/examples/:id", (req, res) => {
  const parsed = GetExampleParams.safeParse({ id: req.params.id });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid example id" });
    return;
  }

  const { id } = parsed.data;
  const profile = KNOWN_LANGUAGES[id];
  const meta = EXAMPLE_META[id];

  if (!profile || !meta) {
    res.status(404).json({ error: `Example '${id}' not found. Valid examples: ${Object.keys(KNOWN_LANGUAGES).join(", ")}` });
    return;
  }

  const result = buildResult(meta.language, meta.script, null, profile);
  res.json(result);
});

export default router;
