# Langlytics

Langlytics is an AI-powered digital inclusion diagnostic tool that scores any language across 7 infrastructure dimensions — from Unicode encoding to LLM representation — and generates a gap analysis and roadmap.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `artifacts/api-server/src/routes/diagnose.ts` — core diagnostic engine (mock heuristics, TODO: real API integrations)
- `artifacts/api-server/src/routes/examples.ts` — 6 pre-built example language profiles
- `artifacts/langlytics/src/pages/` — Landing, Diagnose, Results pages
- `artifacts/langlytics/src/components/` — ScoreGauge, CategoryCard, ExampleCard
- `artifacts/langlytics/src/lib/diagnosticTypes.ts` — shared types and color utilities

## Architecture decisions

- Contract-first: OpenAPI spec → codegen → typed hooks and Zod schemas
- No database: diagnostic engine is stateless mock heuristics; results pass through sessionStorage
- Framer Motion for entrance animations and micro-interactions
- Recharts RadarChart for category visualization on results page
- Score status uses a 5-tier color system (critical → excellent) consistent across all views
- Diagnostic engine in `diagnose.ts` has TODO comments marking where real API calls belong

## Product

- Landing page with product pitch, stats strip, 7-dimension explainer, and 6 example language cards
- Diagnose page: input form (language, script, sample text) + example browser
- Results dashboard: SVG arc gauge, executive summary, radar chart, 7 category cards, gap analysis, phased roadmap
- All 6 example languages (English, French, Arabic, Tamazight, Quechua, Cherokee) are clickable and load full reports instantly

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
