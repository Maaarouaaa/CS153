# Langlytics — Digital Inclusion Diagnostic Tool

> **A research-grade tool for measuring the digital infrastructure support of any language in the world.**

Langlytics analyzes how well a language is supported across the full digital technology stack — from Unicode encoding and font rendering to machine translation, speech recognition, and LLM representation. Enter a language name and optional sample text to receive a scored diagnostic report with live script detection, tokenizer-efficiency estimates, gap analysis, and a prioritized roadmap.

---

## Project Description

The global language technology landscape is deeply unequal. While English and a handful of other languages benefit from decades of NLP research, commercial investment, and digital infrastructure, the vast majority of the world's 7,000+ languages have little to no digital presence. Langlytics makes this inequality visible and measurable.

**Langlytics scores a language across 7 dimensions:**

| Dimension | What it measures |
|---|---|
| Unicode / Script Support | Codepoint coverage, bidirectionality, combining marks |
| Font & Rendering Support | Quality fonts, cross-platform rendering, web font availability |
| Keyboard & Input Support | Default OS keyboard layouts, IMEs, mobile input methods |
| Web & Corpus Presence | Wikipedia size, CommonCrawl representation, NLP dataset coverage |
| Machine Translation Support | MT system coverage, translation quality, parallel data availability |
| Speech Recognition & TTS | ASR accuracy, TTS systems, labeled voice dataset size |
| LLM & Tokenizer Support | Foundation model training data, tokenization efficiency |

Each dimension is scored 0–15. The overall Digital Inclusion Score is the normalized sum (0–100), placed into one of five tiers from Tier 1 (Digitally Privileged) to Tier 5 (Digitally Absent).

---

## Setup Instructions

### Prerequisites

- Node.js 20+
- pnpm 9+

### Installation

```bash
# Install all dependencies
pnpm install
```

### Running the App

Start the API server:

```bash
pnpm --filter @workspace/api-server run dev
```

Start the frontend (in a second terminal):

```bash
pnpm --filter @workspace/langlytics run dev
```

The app will be available at the URL shown in your terminal.

### Environment Variables

No API keys are required to run the MVP. The diagnostic engine uses a research-grade heuristic model.

For future API integrations (see "Planned Integrations" below), the following variables will be needed:

```env
# Planned — not yet required
UNICODE_CLDR_API_KEY=
COMMON_CRAWL_API_KEY=
HUGGINGFACE_API_KEY=
GOOGLE_TRANSLATE_API_KEY=
```

---

## Project Structure

```
artifacts/
  api-server/          — Express 5 backend (TypeScript)
    src/routes/
      diagnose.ts      — Core diagnostic engine, script detection, tokenizer estimates
      examples.ts      — Pre-built example language profiles
  langlytics/          — React + Vite frontend (TypeScript)
    src/
      pages/
        Landing.tsx    — Hero, stats, example comparison grid
        Diagnose.tsx   — Input form + example browser
        Results.tsx    — Full diagnostic report dashboard
      components/
        ScoreGauge.tsx     — SVG arc gauge for overall score
        CategoryCard.tsx   — Per-dimension score card with progress bar + evidence labels
        ExampleCard.tsx    — Clickable language comparison card
      lib/
        diagnosticTypes.ts — Shared type definitions and color utilities
lib/
  api-spec/openapi.yaml — OpenAPI contract (source of truth)
  api-client-react/    — Generated React Query hooks
  api-zod/             — Generated Zod validation schemas
```

---

## Current MVP Features

- Full React dashboard for digital inclusion scoring
- Express/TypeScript API diagnostic engine
- Category scoring across Unicode, fonts, keyboards, corpora, MT, speech, and LLM/tokenizer support
- Live script detection for Latin, Arabic, Tifinagh, Cherokee, and Canadian Aboriginal Syllabics samples
- Tokenizer-efficiency estimate from user-submitted sample text
- Evidence labels for each score: live check, estimated, or mock database
- Category-level “next improvement” recommendations
- Phased roadmap generator for infrastructure-building
- Methodology/transparency section explaining what is real vs. estimated

## Planned API Integrations

The current version combines a research-grade heuristic model with early live diagnostics from sample text. The following real data sources are planned for v2:

- **Unicode CLDR** (`cldr.unicode.org`) — Script metadata, locale coverage, keyboard layouts
- **CommonCrawl stats** — Actual web corpus size per language
- **OPUS MT** (`opus.nlpl.eu`) — Machine translation model and data availability
- **Mozilla Common Voice** — Speech dataset size and language coverage
- **HuggingFace Hub API** — Model availability, tokenizer efficiency analysis
- **Ethnologue / Glottolog** — Language family, speaker count, endangerment status
- **Wikipedia API** — Article count, edit activity, content size per language

To add a real integration, replace the `estimateProfileForUnknown()` function in `artifacts/api-server/src/routes/diagnose.ts` with API calls to the sources above.

---

## AI Usage Disclosure

This project was developed with the assistance of an AI coding assistant (Replit Agent). The following components were AI-assisted:

- **Project scaffolding** — Directory structure, TypeScript configuration, OpenAPI contract design
- **Diagnostic heuristics** — The mock scoring logic for known languages (English, French, Arabic, Tamazight, Quechua, Cherokee) was authored with AI assistance and reviewed for factual accuracy against published research
- **Frontend components** — UI layout, Recharts radar visualization, and animation patterns
- **Roadmap content** — Phase descriptions and intervention recommendations were generated with AI and are based on published NLP literature on low-resource language technology

**Important:** The diagnostic scores and roadmap content in this tool are illustrative heuristics for research and demonstration purposes. They are not peer-reviewed assessments. For authoritative language technology assessments, consult:
- The CRUBADAN project (corpus sizes)
- The SIGMORPHON shared tasks (morphological NLP)
- The JHU BABEL program (low-resource ASR research)
- The Endangered Languages Project

---

## Example Languages

| Language | Script | Score | Tier |
|---|---|---|---|
| English | Latin | ~97 | Tier 1 — Digitally Privileged |
| French | Latin Extended | ~94 | Tier 1 — Digitally Privileged |
| Arabic | Arabic | ~82 | Tier 2 — Well Supported |
| Cherokee | Cherokee Syllabary | ~62 | Tier 3 — Emerging Coverage |
| Quechua | Latin (Quechua) | ~43 | Tier 4 — Critically Underserved |
| Tamazight | Tifinagh | ~38 | Tier 4 — Critically Underserved |

---

## License

MIT
