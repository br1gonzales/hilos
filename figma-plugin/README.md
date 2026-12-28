# Local Figma Plugin — Hilos - Multi-Brand Design System

Works on **Starter / Free, Professional, Organization, and Enterprise** Figma plans via the **Figma Plugin API** (no Enterprise REST API plan required).

## How to Test End-to-End (60 Seconds)

1. Open the **Figma Desktop app** and open your design file (**`RN 0.88 Multi-Brand Tokens`**).
2. Go to **Plugins → Development → Import plugin from manifest…** and select:
   ```text
   figma-plugin/manifest.json
   ```
3. Run **Hilos - Multi-Brand Design System**:
   - Click **1. Seed Variables** — creates real Figma Variable Collections (`Primitives` + `Semantic` with 3 brands × Light/Dark, or 6 separate 1-mode collections automatically if you're on Starter/Free).
   - Open **Local Variables** in Figma and tweak any color (e.g., change `color/blue/600` to teal `#0F766E`).
   - Click **2. Export DTCG JSON** → **Download `figma-export.json`**.
4. Update the repo & run the Style Dictionary v4 + WCAG 2.1 AA contrast gate:
   ```bash
   npm run import:figma -- ~/Downloads/figma-export.json
   npm run build:tokens
   npm test
   ```
   *(Try setting a light pastel color for `color/blue/600` — `npm test` will automatically **fail** the WCAG 2.1 AA `>= 4.5:1` contrast check!)*
