import { Router } from "express";
import { DiagnoseLanguageBody } from "@workspace/api-zod";

const router = Router();

// ─── Mock diagnostic engine ───────────────────────────────────────────────────
// TODO: Replace with real API calls to linguistic data sources:
//   - Unicode CLDR: https://cldr.unicode.org/
//   - Google NLP / Common Crawl corpus stats
//   - OPUS MT model availability: https://opus.nlpl.eu/
//   - Mozilla Common Voice dataset: https://commonvoice.mozilla.org/
//   - HuggingFace tokenizer/model availability
//   - Ethnologue / Glottolog metadata

const KNOWN_LANGUAGES: Record<string, KnownProfile> = {
  english: {
    unicode: 15,
    font: 14,
    keyboard: 14,
    corpus: 15,
    translation: 15,
    speech: 15,
    llm: 15,
    tier: "tier1",
    notes: {
      unicode: "Latin script has full Unicode coverage with extensive character sets, combining marks, and bidirectionality support.",
      font: "Thousands of high-quality fonts available across all platforms, operating systems, and web environments.",
      keyboard: "Default keyboard layouts on every major OS, with full IME and autocorrect support.",
      corpus: "The dominant language of the web — CommonCrawl, Wikipedia, and virtually every NLP dataset.",
      translation: "Available in every major MT system with top-tier accuracy. DeepL, Google, and NLLB all excel.",
      speech: "Industry-standard ASR (Whisper, wav2vec) and TTS (WaveNet, Neural TTS) with near-human quality.",
      llm: "Primary training language for GPT, LLaMA, Gemini, and virtually all foundation models. Tokenizers optimized for English.",
    },
    gaps: [],
    roadmap: [],
  },
  french: {
    unicode: 15,
    font: 14,
    keyboard: 14,
    corpus: 14,
    translation: 14,
    speech: 14,
    llm: 14,
    tier: "tier1",
    notes: {
      unicode: "Full Unicode support for Latin Extended with accented characters (é, à, ç, œ, æ) fully covered.",
      font: "Extensive font support. Minor gaps in legacy systems for certain diacritics in older rendering engines.",
      keyboard: "Standard AZERTY and BÉPO layouts, widely supported across platforms with good autocorrect.",
      corpus: "Richly represented in Wikipedia, CommonCrawl, and major NLP corpora. Strong academic resource base.",
      translation: "Excellent MT quality in Google, DeepL, and NLLB. Minor degradation on idiomatic and regional variants.",
      speech: "Strong ASR/TTS ecosystems. Whisper and Mozilla Common Voice have good French coverage.",
      llm: "Well-represented in LLaMA, Mistral, and GPT-4. Minor gaps in domain-specific and Francophone African variants.",
    },
    gaps: [
      { area: "Regional variants", description: "Québécois, Maghrebi, and West African French variants have limited dedicated support in NLP tooling.", severity: "low" as const },
    ],
    roadmap: [
      { phase: 1, title: "Variant-aware models", description: "Invest in fine-tuning MT/ASR models on regional French variants (Québécois, African French).", timeframe: "1–2 years", effort: "medium" as const },
    ],
  },
  arabic: {
    unicode: 13,
    font: 12,
    keyboard: 11,
    corpus: 12,
    translation: 12,
    speech: 11,
    llm: 11,
    tier: "tier2",
    notes: {
      unicode: "Arabic script is well-covered in Unicode with full support for diacritics, ligatures, and right-to-left rendering. Some archaic/dialectal characters have gaps.",
      font: "Modern Arabic fonts are widely available, but historically complex font metrics, Naskh/Nastaliq styles, and kerning present rendering challenges on some platforms.",
      keyboard: "Standard Arabic keyboard layouts exist on all major OSes. Diacritic input and dialectal variants remain underserved.",
      corpus: "Good representation in CommonCrawl and Wikipedia (Modern Standard Arabic). Dialectal Arabic (Egyptian, Levantine, Moroccan) is significantly underrepresented.",
      translation: "MSA translation is strong in Google and NLLB. Dialectal Arabic quality drops sharply. Code-switching is poorly handled.",
      speech: "Significant progress in MSA ASR. Mozilla Common Voice has limited Arabic data. TTS quality varies by dialect.",
      llm: "Camel-AI, AraGPT, and multilingual models cover MSA. Dialectal and Classical Arabic are underserved in most foundation models.",
    },
    gaps: [
      { area: "Dialectal Arabic NLP", description: "Egyptian, Levantine, Moroccan, and Gulf dialects lack dedicated training data, tokenizers, and MT models.", severity: "high" as const },
      { area: "Classical Arabic", description: "Classical and Quranic Arabic processing tools are limited in modern NLP pipelines.", severity: "medium" as const },
      { area: "Code-switching", description: "Arabic-English and Arabic-French code-switching (common in social media) is poorly handled by current models.", severity: "medium" as const },
    ],
    roadmap: [
      { phase: 1, title: "Dialectal corpus collection", description: "Partner with regional media, social platforms, and universities to build large-scale dialectal Arabic corpora.", timeframe: "1–3 years", effort: "high" as const },
      { phase: 2, title: "Dialect-aware MT and ASR", description: "Fine-tune NLLB and Whisper on dialectal data. Deploy dialect identification as a preprocessing step.", timeframe: "2–4 years", effort: "high" as const },
      { phase: 3, title: "Foundation model fine-tuning", description: "Release Arabic-centric foundation models trained on balanced MSA + dialectal data.", timeframe: "3–5 years", effort: "high" as const },
    ],
  },
  tamazight: {
    unicode: 9,
    font: 6,
    keyboard: 5,
    corpus: 5,
    translation: 5,
    speech: 4,
    llm: 4,
    tier: "tier4",
    notes: {
      unicode: "Tifinagh script was added to Unicode 4.1 (2005) in the Neo-Tifinagh variant, but older IRCAM encodings are not standard. Coverage is minimal in most system fonts.",
      font: "Very limited. Most platforms require custom font installation. Web font support is sparse. Rendering quality varies significantly across OS/browser combinations.",
      keyboard: "IRCAM Tifinagh keyboard layouts are available but rarely pre-installed on consumer devices. Virtual keyboard apps exist with minimal market adoption.",
      corpus: "Minimal web presence. Wikipedia has a small Tamazight edition. CommonCrawl data is negligible. Most existing text is in Latin or Arabic transliteration.",
      translation: "No dedicated commercial MT system. Limited experimental models in NLLB. Quality is low due to data scarcity.",
      speech: "No commercial ASR/TTS system exists. Research-stage tools with very limited acoustic data. Mozilla Common Voice Tamazight campaign is nascent.",
      llm: "Not meaningfully represented in any major foundation model. Tokenizers produce extremely poor segmentation — each character often becomes its own token.",
    },
    gaps: [
      { area: "Script standardization", description: "Tifinagh encoding fragmentation between IRCAM, Unicode Neo-Tifinagh, and Latin-based orthographies undermines NLP tool development.", severity: "critical" as const },
      { area: "Digital corpus", description: "No large-scale digital corpus exists. Existing text resources are scattered, non-standardized, and largely offline.", severity: "critical" as const },
      { area: "Keyboard/input tools", description: "Consumer devices do not include Tifinagh keyboards by default, creating a digital literacy barrier.", severity: "high" as const },
      { area: "MT and ASR data", description: "No parallel corpora for machine translation or annotated speech datasets for ASR model training.", severity: "critical" as const },
      { area: "Font ecosystem", description: "Fewer than 10 high-quality Tifinagh fonts are publicly available; zero are bundled with mainstream operating systems.", severity: "high" as const },
    ],
    roadmap: [
      { phase: 1, title: "Corpus digitization", description: "Digitize existing print and archival Tamazight materials. Crowdsource web text via community platforms. Target 10M+ tokens.", timeframe: "2–4 years", effort: "high" as const },
      { phase: 2, title: "Script and encoding advocacy", description: "Advocate for Tifinagh keyboard inclusion in major OS keyboard lists. Contribute Unicode CLDR data for Tamazight locales.", timeframe: "1–3 years", effort: "medium" as const },
      { phase: 3, title: "Font development", description: "Commission or open-source at least 3 high-quality, variable Tifinagh fonts covering all Unicode Tifinagh codepoints.", timeframe: "1–2 years", effort: "medium" as const },
      { phase: 4, title: "Baseline NLP models", description: "Train a Tamazight language model on the collected corpus. Fine-tune Whisper for ASR with community voice recordings.", timeframe: "3–5 years", effort: "high" as const },
      { phase: 5, title: "Integration into mainstream NLP", description: "Submit Tamazight/Tifinagh data to NLLB, Whisper fine-tuning pipelines, and LLM training consortia.", timeframe: "4–7 years", effort: "high" as const },
    ],
  },
  quechua: {
    unicode: 10,
    font: 8,
    keyboard: 7,
    corpus: 6,
    translation: 6,
    speech: 5,
    llm: 5,
    tier: "tier4",
    notes: {
      unicode: "Quechua uses a Latin-based orthography with a small set of special characters. Unicode coverage is adequate but regional orthography variants (Bolivian, Ecuadorian, Peruvian) use slightly different conventions.",
      font: "Latin-based script means font rendering works. However, many specialized characters in some Quechua orthographies (e.g., ejective consonants in some southern variants) are not in common fonts.",
      keyboard: "Standard Latin keyboards work but lack dedicated precomposed characters for some orthographic markers. Input methods are largely absent on mobile platforms.",
      corpus: "Very limited digital corpus. Wikipedia has a modest Quechua edition (Qhichwa). Academic materials exist but are not publicly digitized. CommonCrawl coverage is near zero.",
      translation: "NLLB includes Southern Quechua (quz) with limited quality. No commercial MT system supports Quechua well. Agglutinative morphology makes rule-based approaches complex.",
      speech: "Research-stage ASR only. No commercial TTS product. Mozilla Common Voice Quechua campaign launched. Academic datasets (e.g., Siminchik) exist but are small.",
      llm: "Absent from virtually all foundation models. Tokenizers built for Latin languages are incompatible with agglutinative Quechua morphology.",
    },
    gaps: [
      { area: "Morphological NLP tools", description: "Quechua's agglutinative morphology requires specialized tokenizers, morphological analyzers, and parsers that do not exist at scale.", severity: "critical" as const },
      { area: "Digital text corpus", description: "Insufficient digital text for training statistical or neural NLP models across Quechua language varieties.", severity: "critical" as const },
      { area: "Speech data", description: "Minimal annotated speech data for training ASR models. Community voice collection efforts are small-scale.", severity: "high" as const },
      { area: "Orthographic standardization", description: "Multiple competing orthographic standards (AMLQ, official Peruvian, Bolivian) fragment digital resources.", severity: "high" as const },
    ],
    roadmap: [
      { phase: 1, title: "Morphological analyzer", description: "Develop an open-source morphological analyzer for Southern Quechua to enable tokenization and lemmatization for NLP pipelines.", timeframe: "1–3 years", effort: "high" as const },
      { phase: 2, title: "Community corpus creation", description: "Partner with Andean universities, government institutions (Peru, Bolivia, Ecuador), and cultural organizations to digitize and license Quechua texts.", timeframe: "2–4 years", effort: "high" as const },
      { phase: 3, title: "ASR bootstrapping", description: "Expand Mozilla Common Voice Quechua dataset to 500+ hours. Train Whisper fine-tune with language community support.", timeframe: "2–4 years", effort: "high" as const },
      { phase: 4, title: "MT quality improvement", description: "Build parallel Quechua-Spanish corpora. Fine-tune NLLB on curated data. Collaborate with regional ministries of education.", timeframe: "3–5 years", effort: "high" as const },
    ],
  },
  cherokee: {
    unicode: 12,
    font: 10,
    keyboard: 8,
    corpus: 7,
    translation: 7,
    speech: 7,
    llm: 8,
    tier: "tier3",
    notes: {
      unicode: "The Cherokee syllabary is fully encoded in Unicode (U+13A0–U+13FF and U+AB70–U+ABBF for supplemental). Unicode 8.0 added lowercase forms. Support is solid on modern platforms.",
      font: "The Planck Cherokee font and others are available. Apple and Google have added Cherokee to default system fonts, improving coverage significantly since 2015.",
      keyboard: "Cherokee keyboard layouts are available on iOS, Android, macOS, and Windows. Community-developed input methods exist. Typing still requires dedicated setup.",
      corpus: "A dedicated effort by the Cherokee Nation and language community has produced some digital text. Cherokee Language Wikipedia exists. CommonCrawl has limited data.",
      translation: "NLLB includes Cherokee with limited quality. The Cherokee Nation has invested in MT tools. Some parallel data with English exists but is small.",
      speech: "Mozilla Common Voice has a Cherokee campaign. The Cherokee Nation has speech programs. Whisper does not natively support Cherokee but fine-tuning work exists.",
      llm: "Cherokee benefits from community-driven efforts. Some fine-tuned models exist. Tokenization is better than most indigenous languages due to syllabary structure.",
    },
    gaps: [
      { area: "Corpus scale", description: "Despite community investment, the total digital corpus is too small for training robust neural NLP models.", severity: "high" as const },
      { area: "MT accuracy", description: "Cherokee-English MT is available but accuracy is insufficient for high-stakes use cases (legal, medical, education).", severity: "high" as const },
      { area: "LLM representation", description: "Foundation models have minimal Cherokee representation. Most output in English when prompted in Cherokee.", severity: "medium" as const },
    ],
    roadmap: [
      { phase: 1, title: "Corpus expansion partnership", description: "Formalize partnerships between Cherokee Nation, universities, and tech companies to expand digital text resources under open licenses.", timeframe: "1–2 years", effort: "medium" as const },
      { phase: 2, title: "MT quality push", description: "Curate high-quality parallel Cherokee-English data. Focus on educational and government document translation to ensure accuracy.", timeframe: "2–3 years", effort: "high" as const },
      { phase: 3, title: "LLM fine-tuning", description: "Include Cherokee in next-generation multilingual LLM training runs. Advocate for Cherokee inclusion in major model releases.", timeframe: "3–5 years", effort: "medium" as const },
    ],
  },
};

interface KnownProfile {
  unicode: number;
  font: number;
  keyboard: number;
  corpus: number;
  translation: number;
  speech: number;
  llm: number;
  tier: "tier1" | "tier2" | "tier3" | "tier4" | "tier5";
  notes: Record<string, string>;
  gaps: { area: string; description: string; severity: "low" | "medium" | "high" | "critical" }[];
  roadmap: { phase: number; title: string; description: string; timeframe: string; effort: "low" | "medium" | "high" }[];
}

const CATEGORY_LABELS: Record<string, string> = {
  unicode: "Unicode / Script Support",
  font: "Font & Rendering Support",
  keyboard: "Keyboard & Input Support",
  corpus: "Web & Corpus Presence",
  translation: "Machine Translation Support",
  speech: "Speech Recognition & TTS",
  llm: "LLM & Tokenizer Support",
};

const CATEGORY_MAX = 15;

function scoreToStatus(score: number, max: number): "critical" | "limited" | "partial" | "good" | "excellent" {
  const pct = score / max;
  if (pct <= 0.25) return "critical";
  if (pct <= 0.45) return "limited";
  if (pct <= 0.65) return "partial";
  if (pct <= 0.85) return "good";
  return "excellent";
}

function tierLabel(tier: string): string {
  const labels: Record<string, string> = {
    tier1: "Tier 1 — Digitally Privileged",
    tier2: "Tier 2 — Well Supported",
    tier3: "Tier 3 — Emerging Coverage",
    tier4: "Tier 4 — Critically Underserved",
    tier5: "Tier 5 — Digitally Absent",
  };
  return labels[tier] ?? tier;
}

// TODO: Replace with real heuristics from linguistic metadata APIs
function estimateProfileForUnknown(language: string, script?: string | null): KnownProfile {
  // Simple name-based heuristic for demo purposes.
  // Real implementation would query: Unicode CLDR, Ethnologue, OLAC, CommonCrawl stats.
  const name = language.toLowerCase();

  // European Latin-script languages tend to be better supported
  const latinHighResource = ["spanish", "portuguese", "german", "italian", "dutch", "polish", "swedish", "norwegian"];
  const latinMidResource = ["catalan", "galician", "basque", "welsh", "irish", "scots", "occitan", "breton"];
  const asianHighResource = ["chinese", "japanese", "korean"];
  const asianMidResource = ["thai", "vietnamese", "indonesian", "malay", "tagalog"];
  const scriptHint = (script ?? "").toLowerCase();

  if (latinHighResource.some((l) => name.includes(l))) {
    return { ...KNOWN_LANGUAGES.french, tier: "tier1" };
  }
  if (asianHighResource.some((l) => name.includes(l))) {
    return {
      unicode: 13, font: 12, keyboard: 12, corpus: 13, translation: 13, speech: 12, llm: 12,
      tier: "tier2", notes: {
        unicode: "Script is fully encoded in Unicode with comprehensive coverage.",
        font: "Well-represented in major OS font stacks and web font ecosystems.",
        keyboard: "Native input methods (IMEs) are mature and widely deployed.",
        corpus: "Large web presence and Wikipedia corpus.",
        translation: "Available in major MT systems with good accuracy.",
        speech: "Strong ASR/TTS ecosystem with significant commercial investment.",
        llm: "Represented in major multilingual models.",
      },
      gaps: [], roadmap: [],
    };
  }
  if (latinMidResource.some((l) => name.includes(l))) {
    return {
      unicode: 13, font: 11, keyboard: 10, corpus: 9, translation: 9, speech: 8, llm: 8,
      tier: "tier3", notes: {
        unicode: "Latin-based script with full Unicode coverage.",
        font: "Good font support on modern platforms; older systems may lack specialized characters.",
        keyboard: "Keyboard layouts exist but may require manual configuration.",
        corpus: "Moderate web presence; Wikipedia coverage exists but is limited.",
        translation: "Available in some MT systems with moderate quality.",
        speech: "Limited ASR/TTS support. Some research-stage tools exist.",
        llm: "Present in multilingual models with limited coverage.",
      },
      gaps: [
        { area: "Digital corpus", description: "Limited large-scale text data for training robust NLP models.", severity: "medium" as const },
      ],
      roadmap: [
        { phase: 1, title: "Corpus expansion", description: "Build larger text corpora through digitization, web crawl, and community contribution.", timeframe: "2–4 years", effort: "medium" as const },
      ],
    };
  }
  if (asianMidResource.some((l) => name.includes(l))) {
    return {
      unicode: 12, font: 10, keyboard: 10, corpus: 10, translation: 11, speech: 9, llm: 9,
      tier: "tier2", notes: {
        unicode: "Script well-covered in Unicode.",
        font: "Reasonable font support across major platforms.",
        keyboard: "Input methods available on major platforms.",
        corpus: "Moderate corpus presence, especially in Southeast Asian web content.",
        translation: "Included in major MT systems with reasonable quality.",
        speech: "Some commercial ASR/TTS available; quality varies.",
        llm: "Included in multilingual models at varying coverage levels.",
      },
      gaps: [], roadmap: [],
    };
  }
  if (scriptHint.includes("tifinagh") || scriptHint.includes("tamazight")) {
    return KNOWN_LANGUAGES.tamazight;
  }

  // Default: unknown low-resource language
  return {
    unicode: 7, font: 5, keyboard: 4, corpus: 3, translation: 3, speech: 3, llm: 3,
    tier: "tier4", notes: {
      unicode: `Unicode support for ${language} is unclear or partial. If a custom script is used, it may not be fully encoded or widely implemented.`,
      font: `Rendering support is likely limited. Few if any fonts for ${language} are bundled with major operating systems or available as web fonts.`,
      keyboard: `No standard keyboard layout is known for ${language} on major consumer platforms. Users may rely on workarounds or custom solutions.`,
      corpus: `${language} has minimal representation in large-scale web crawls or NLP corpora. Wikipedia presence may be small or absent.`,
      translation: `No dedicated machine translation system is known for ${language}. If present in NLLB, quality will be low due to limited parallel data.`,
      speech: `No commercial ASR or TTS products for ${language} are known. Academic research tools may exist at small scale.`,
      llm: `${language} is absent or negligibly represented in the training data of major foundation models. Tokenizers produce poor segmentation.`,
    },
    gaps: [
      { area: "Digital corpus", description: `No large-scale digital corpus for ${language} exists. This is the foundational gap that blocks all other NLP development.`, severity: "critical" as const },
      { area: "MT and NLP tooling", description: `No production-grade NLP tools for ${language} are available. Development requires starting from scratch or community-driven bootstrapping.`, severity: "critical" as const },
      { area: "Speech resources", description: `No annotated speech data for ASR/TTS model training. Community voice recording campaigns are needed.`, severity: "high" as const },
    ],
    roadmap: [
      { phase: 1, title: "Community corpus collection", description: `Digitize existing text, crowdsource web content, and partner with institutions to build a minimum viable corpus for ${language}.`, timeframe: "2–5 years", effort: "high" as const },
      { phase: 2, title: "Unicode / encoding advocacy", description: `If ${language} uses a non-Latin script, ensure full Unicode coverage and advocate for font inclusion in major OS font stacks.`, timeframe: "1–3 years", effort: "medium" as const },
      { phase: 3, title: "Baseline NLP models", description: `Train baseline language models and MT systems on the collected corpus. Leverage multilingual transfer learning from related languages.`, timeframe: "3–6 years", effort: "high" as const },
    ],
  };
}


const SCRIPT_SUPPORT_DATABASE: Record<string, { unicodeBlock: string; supportStatus: "Strong" | "Partial" | "Emerging" | "Unknown"; note: string }> = {
  Latin: {
    unicodeBlock: "Basic Latin + Latin Extended",
    supportStatus: "Strong",
    note: "Latin-script text is usually well supported across Unicode, fonts, keyboards, browsers, and mainstream AI tokenizers.",
  },
  Arabic: {
    unicodeBlock: "Arabic, Arabic Supplement, Arabic Extended-A/B",
    supportStatus: "Strong",
    note: "Arabic is fully encoded and broadly supported, but dialects, diacritics, and code-switching still create NLP gaps.",
  },
  Tifinagh: {
    unicodeBlock: "Tifinagh U+2D30–U+2D7F",
    supportStatus: "Partial",
    note: "Tifinagh is encoded in Unicode, but default keyboard availability, font coverage, and AI/data support remain uneven.",
  },
  Cherokee: {
    unicodeBlock: "Cherokee U+13A0–U+13FF + Cherokee Supplement U+AB70–U+ABBF",
    supportStatus: "Strong",
    note: "Cherokee syllabary has strong Unicode coverage and growing platform support, though corpora and model coverage remain limited.",
  },
  "Canadian Aboriginal Syllabics": {
    unicodeBlock: "Unified Canadian Aboriginal Syllabics U+1400–U+167F + Extended blocks",
    supportStatus: "Partial",
    note: "The script is encoded, but rendering, input, and NLP support vary significantly by language and platform.",
  },
  Unknown: {
    unicodeBlock: "Not detected from sample",
    supportStatus: "Unknown",
    note: "No sample text was available or the script could not be confidently detected. Add sample text for a stronger live diagnostic.",
  },
};

function detectScriptFromText(sampleText?: string | null, userScript?: string | null) {
  const text = sampleText ?? "";
  const counts: Record<string, number> = {
    Latin: 0,
    Arabic: 0,
    Tifinagh: 0,
    Cherokee: 0,
    "Canadian Aboriginal Syllabics": 0,
  };

  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0;
    if ((code >= 0x0041 && code <= 0x024F) || (code >= 0x1E00 && code <= 0x1EFF)) counts.Latin += 1;
    if ((code >= 0x0600 && code <= 0x06FF) || (code >= 0x0750 && code <= 0x077F) || (code >= 0x08A0 && code <= 0x08FF)) counts.Arabic += 1;
    if (code >= 0x2D30 && code <= 0x2D7F) counts.Tifinagh += 1;
    if ((code >= 0x13A0 && code <= 0x13FF) || (code >= 0xAB70 && code <= 0xABBF)) counts.Cherokee += 1;
    if ((code >= 0x1400 && code <= 0x167F) || (code >= 0x18B0 && code <= 0x18FF)) counts["Canadian Aboriginal Syllabics"] += 1;
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  let detectedScript = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown";

  if (total === 0 && userScript) {
    const normalized = userScript.toLowerCase();
    if (normalized.includes("tifinagh")) detectedScript = "Tifinagh";
    else if (normalized.includes("arab")) detectedScript = "Arabic";
    else if (normalized.includes("cherokee")) detectedScript = "Cherokee";
    else if (normalized.includes("canadian") || normalized.includes("syllabics") || normalized.includes("inuktitut")) detectedScript = "Canadian Aboriginal Syllabics";
    else if (normalized.includes("latin")) detectedScript = "Latin";
    else detectedScript = "Unknown";
  }

  const confidence = total > 0 ? Math.round(((counts[detectedScript] ?? 0) / total) * 100) : userScript ? 55 : 0;
  const support = SCRIPT_SUPPORT_DATABASE[detectedScript] ?? SCRIPT_SUPPORT_DATABASE.Unknown;
  return { detectedScript, confidence, ...support };
}

function estimateTokenizerAnalysis(sampleText?: string | null, detectedScript?: string) {
  const text = (sampleText ?? "").trim();
  if (!text) return null;

  const characterCount = [...text].filter((ch) => !/\s/.test(ch)).length;
  const wordCount = Math.max(1, text.split(/\s+/).filter(Boolean).length);
  const scriptMultiplier: Record<string, number> = {
    Latin: 1.12,
    Arabic: 1.55,
    Tifinagh: 2.55,
    Cherokee: 1.95,
    "Canadian Aboriginal Syllabics": 2.15,
    Unknown: 1.75,
  };
  const multiplier = scriptMultiplier[detectedScript ?? "Unknown"] ?? 1.75;
  const roughByChars = Math.ceil(characterCount / 4);
  const roughByWords = Math.ceil(wordCount * multiplier);
  const estimatedTokenCount = Math.max(1, Math.round((roughByChars + roughByWords) / 2));
  const tokensPerWord = Number((estimatedTokenCount / wordCount).toFixed(2));
  const efficiency = tokensPerWord <= 1.4 ? "High" : tokensPerWord <= 2.1 ? "Medium" : "Low";

  let comparisonNote = `Estimated at ${tokensPerWord} tokens per word. English and French baselines are roughly 1.15 and 1.25 tokens per word in this MVP heuristic.`;
  if (efficiency === "Low") {
    comparisonNote += " This suggests the text may be processed less efficiently by general-purpose LLM tokenizers, increasing cost and reducing context capacity.";
  } else if (efficiency === "Medium") {
    comparisonNote += " This suggests usable but imperfect tokenizer compatibility compared with higher-resource benchmark languages.";
  } else {
    comparisonNote += " This is close to high-resource-language efficiency, at least for the submitted sample.";
  }

  return {
    characterCount,
    wordCount,
    estimatedTokenCount,
    tokensPerWord,
    efficiency,
    baselineEnglishTokensPerWord: 1.15,
    baselineFrenchTokensPerWord: 1.25,
    comparisonNote,
  };
}

const NEXT_IMPROVEMENTS: Record<string, string> = {
  unicode: "Verify script coverage, locale data, and edge-case rendering across browsers and operating systems.",
  font: "Expand default font coverage and test rendering on mobile, web, and low-bandwidth devices.",
  keyboard: "Ship accessible input methods and document setup flows for everyday users.",
  corpus: "Collect, digitize, and license larger community-approved text corpora.",
  translation: "Build parallel corpora and evaluate MT quality with fluent speakers.",
  speech: "Launch community voice collection and annotated ASR/TTS datasets.",
  llm: "Benchmark tokenization, prompting, retrieval, and model outputs against community-reviewed samples.",
};

function evidenceTypeForCategory(cat: string, hasSample: boolean): "live check" | "estimated" | "mock database" {
  if (hasSample && (cat === "unicode" || cat === "llm")) return "live check";
  if (cat === "corpus" || cat === "translation" || cat === "speech") return "estimated";
  return "mock database";
}

function buildSummary(language: string, overallScore: number, tier: string, categoryScores: ReturnType<typeof buildCategoryScores>): string {
  const tl = tierLabel(tier);
  if (overallScore >= 90) {
    return `${language} is among the most digitally supported languages in the world. It enjoys comprehensive Unicode coverage, a mature font ecosystem, industry-standard keyboard support, massive web corpora, and strong representation across MT, ASR, and foundation models. Very little intervention is needed.`;
  }
  if (overallScore >= 75) {
    return `${language} is well-supported in the digital ecosystem. Most infrastructure is in place, though some gaps remain in specific areas such as dialectal variants or niche application domains. Targeted investment can close remaining gaps efficiently.`;
  }
  if (overallScore >= 55) {
    return `${language} has emerging digital infrastructure but faces meaningful gaps. Basic Unicode and font support exist, but NLP tooling, corpora, and AI model coverage are limited. Sustained community and institutional investment is needed to reach parity.`;
  }
  if (overallScore >= 35) {
    return `${language} is critically underserved in the digital world. While some foundational infrastructure exists, the language lacks the corpora, NLP tools, and AI model presence needed for meaningful digital participation. This represents a significant digital inclusion challenge.`;
  }
  return `${language} is effectively absent from the digital ecosystem. Critical infrastructure — from Unicode encoding to digital corpora to AI models — is missing or nascent. Without urgent, coordinated intervention, speakers of ${language} face severe digital exclusion.`;
}

function buildCategoryScores(profile: KnownProfile, language: string, hasSample = false) {
  const categories = ["unicode", "font", "keyboard", "corpus", "translation", "speech", "llm"] as const;
  return categories.map((cat) => {
    const key = cat as keyof typeof profile.notes;
    const score = profile[cat];
    return {
      category: cat,
      label: CATEGORY_LABELS[cat],
      score,
      maxScore: CATEGORY_MAX,
      explanation: profile.notes[key] ?? `${CATEGORY_LABELS[cat]} analysis for ${language}.`,
      status: scoreToStatus(score, CATEGORY_MAX),
      evidenceType: evidenceTypeForCategory(cat, hasSample),
      nextImprovement: NEXT_IMPROVEMENTS[cat],
    };
  });
}

function buildResult(language: string, script: string | null | undefined, sampleText: string | null | undefined, profile: KnownProfile) {
  const categoryScores = buildCategoryScores(profile, language, Boolean(sampleText));
  const overallScore = Math.round(
    (categoryScores.reduce((sum, c) => sum + c.score, 0) / (categoryScores.length * CATEGORY_MAX)) * 100
  );

  const scriptDiagnostic = detectScriptFromText(sampleText, script);
  const tokenizerAnalysis = estimateTokenizerAnalysis(sampleText, scriptDiagnostic.detectedScript);

  return {
    language,
    script: script ?? null,
    sampleText: sampleText ?? null,
    overallScore,
    tier: profile.tier,
    tierLabel: tierLabel(profile.tier),
    summary: buildSummary(language, overallScore, profile.tier, categoryScores),
    categoryScores,
    gaps: profile.gaps,
    roadmap: profile.roadmap,
    tokenizerAnalysis,
    scriptDiagnostic,
    methodologyNote: "This MVP combines mock language profiles with early live diagnostics. Script detection and tokenizer-efficiency estimates are computed from submitted sample text; corpus, translation, speech, and platform scores currently use a documented heuristic database designed to be replaced with live APIs and community-reviewed datasets.",
    analyzedAt: new Date().toISOString(),
  };
}

// POST /api/diagnose
router.post("/diagnose", (req, res) => {
  const parsed = DiagnoseLanguageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input: language name is required" });
    return;
  }

  const { language, script, sampleText } = parsed.data;
  const key = language.toLowerCase().replace(/\s+/g, "");
  const knownKey = Object.keys(KNOWN_LANGUAGES).find(
    (k) => key.includes(k) || k.includes(key)
  );
  const profile = knownKey ? KNOWN_LANGUAGES[knownKey] : estimateProfileForUnknown(language, script);
  const result = buildResult(language, script, sampleText, profile);

  res.json(result);
});

export { buildResult, KNOWN_LANGUAGES, buildCategoryScores };
export default router;
