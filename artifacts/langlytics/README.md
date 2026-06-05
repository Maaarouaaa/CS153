# Langlytics

**AI-powered digital inclusion diagnostic tool for underserved languages.**

Langlytics makes language infrastructure gaps visible — scoring a language across Unicode/script support, fonts, keyboards, web/corpus presence, machine translation, speech tools, and LLM/tokenizer compatibility.

---

## Features

### Core diagnostic engine
- Scores any language across 7 infrastructure dimensions (0–15 each, 0–100 overall)
- Assigns a Tier (1–5) from "Digitally Privileged" to "Digitally Absent"
- Generates a narrative summary of strengths, critical gaps, and a phased roadmap
- Radar chart and horizontal bar chart visualizations

### Tokenizer Efficiency Analysis
- Estimates how many tokens per word a language requires in general-purpose AI tokenizers (GPT, LLaMA, etc.)
- Compares the language against English (1.15 tokens/word) and French (1.25 tokens/word) baselines
- Rates efficiency as **High / Medium / Low**
- Displays a mini bar chart for instant visual comparison
- Includes a **custom text input**: paste any sample text to re-run the analysis live in the browser
- Explains why tokenizer efficiency matters for AI inclusion (cost, context window fairness)
- Structured so a real tokenizer library (tiktoken, sentencepiece, HuggingFace tokenizers) can be plugged in later by replacing the `analyzeTokenizerEfficiency` function

### Generated Language Inclusion Reports
- Click **Generate Report** (in the nav or at the bottom of the results page) to produce a full structured text report
- Report includes:
  - Language name, script, overall score, tier
  - Strongest and weakest category scores
  - Tokenizer efficiency summary
  - Script/Unicode summary
  - Key infrastructure gaps ordered by severity
  - Prioritized roadmap (immediate fixes → medium-term infrastructure → long-term AI readiness)
  - Impact paragraph for advocacy use
  - Timestamp and methodology note
- **Copy Report** button (clipboard)
- **Download as .txt** button
- Designed to be usable by community organizations, researchers, and digital inclusion advocates

### Evidence badges
All data points are labeled with one of three evidence badges:
- **Live check** — computed from submitted sample text in real time (script detection, tokenizer estimates)
- **Estimated** — derived from documented heuristic profiles of known language support data
- **Mock database** — drawn from the built-in language profile database (designed to be replaced with live APIs)

---

## What is estimated vs. what is live

| Data point | Method |
|---|---|
| Script detection | Live — computed from Unicode ranges in the sample text |
| Tokenizer efficiency | Live estimate — heuristic multiplier by script family |
| Custom sample tokenizer | Live estimate — run entirely in the browser |
| Unicode / LLM scores | Mock database + live evidence label |
| Corpus / Translation / Speech scores | Estimated (documented heuristic profile) |
| Font / Keyboard scores | Mock database |

---

## Architecture

- **Frontend**: React + Vite + TypeScript (Tailwind CSS, Framer Motion, Recharts)
- **Backend**: Node.js + Express (TypeScript, Zod validation)
- **Shared**: `@workspace/api-zod` (request/response schemas), `@workspace/api-client-react` (React Query hooks)
- Monorepo managed with pnpm workspaces

---

## Future roadmap

- **Real tokenizer integration**: Replace the heuristic `analyzeTokenizerEfficiency` function with tiktoken (for GPT-family models) or HuggingFace tokenizers for other model families
- **Live data sources**: Integrate Unicode CLDR, Wikidata, CommonCrawl stats, OPUS MT availability, Mozilla Common Voice
- **Community datasets**: Allow community-reviewed corrections to language profiles
- **Export formats**: PDF report export, CSV batch analysis
- **Multi-language comparison**: Side-by-side infrastructure comparison across multiple languages
- **Tokenizer model selector**: Let users choose which tokenizer family to benchmark against

---

## Data disclaimer

All scores are diagnostic estimates intended to support advocacy, research, and community-driven language technology development. They are not certified assessments. The tokenizer efficiency analysis uses a script-family heuristic and should be treated as an early diagnostic indicator until a real tokenizer library is integrated.
