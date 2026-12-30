# ADR 001: 3-Tier W3C DTCG Token Pipeline with Style Dictionary v4 & Automated Figma Sync

- **Status:** Accepted
- **Date:** 2026-12-28

## Context
The mobile design system must support **~45 reusable React Native 0.88 components** across **3+ distinct brands**, each supporting **Light and Dark modes**, with frequent token updates originating in **Figma Variables**.

## Decision
1. **3-Tier W3C DTCG Token Model (`$value`, `$type`):**
   - **Primitives (`core/primitives.tokens.json`):** Brand-agnostic palette, spacing, radius, and typography scales. UI components are **prohibited** from importing primitives directly.
   - **Semantic (`brands/<brand>/<mode>.tokens.json`):** Role-based aliases (`surface.canvas`, `text.primary`, `action.primary`) mapped per brand and color scheme.
   - **Component (`semantic.component.*`):** Scoped overrides (e.g., pill vs. rounded button radius per brand).
2. **Build-Time Compilation via Style Dictionary v4 (ESM):**
   - Generates strongly-typed TypeScript theme objects (`@ds/tokens`) at build time — zero runtime JSON parsing or dynamic alias resolution on user devices.
3. **Automated Figma → GitHub Actions Pull Request Gate (`.github/workflows/figma-tokens-sync.yml`):**
   - Triggered via Figma webhook (`repository_dispatch`), manual dispatch, or scheduled drift checks.
   - Runs `sync-figma-variables.mjs`, compiles Style Dictionary v4 outputs, enforces **WCAG 2.1 AA contrast (`>= 4.5:1`)** across every `brand x mode`, and opens a reviewable Pull Request.

## Alternatives Considered
- **2-Tier or Raw Brand Conditionals Inside Components:** Rejected — leads to `brand === 'B'` branching across 45 components and fails when adding a 4th brand.
- **Runtime Token Fetching Over the Network:** Rejected — adds startup latency, offline failure modes, and bypasses TypeScript compile-time safety and automated WCAG contrast gates.

## Consequences
- Adding a 4th brand requires **zero edits** to `@ds/ui` component code — only two new semantic JSON files (`light.tokens.json`, `dark.tokens.json`).
- Broken Figma aliases or inaccessible color pairings fail CI inside the automated PR before ever reaching consuming mobile apps.
