# React Native 0.88 Multi-Brand Design System — Reference Architecture

Production-grade reference monorepo for a **~45-component reusable React Native 0.88 UI library** supporting **3+ brands (Light & Dark modes)**, **Figma Variables → Style Dictionary v4 GitHub Actions sync**, **Froala WebView integration with strict allowlist HTML sanitization**, **Reanimated v4 + Gesture Handler v2**, **Storybook RN v8/v9**, and **VoiceOver / TalkBack accessibility**.

---

## End-to-End Architecture

```mermaid
flowchart LR
    Figma["Figma Variables<br/>(3+ Brands x Light/Dark)"] -->|"Webhook / Dispatch<br/>GitHub Action"| Sync["sync-figma-variables.mjs<br/>(W3C DTCG .tokens.json)"]
    Sync --> SD["Style Dictionary v4<br/>(@ds/tokens Typed Themes)"]
    SD --> Gate["CI Gate: Strict TS +<br/>WCAG 2.1 AA >= 4.5:1 + XSS Tests"]
    Gate --> UI["@ds/ui (~45 Components)<br/>Atoms / Molecules / Organisms / Templates"]
    UI --> Demo["apps/demo<br/>Storybook RN + Host App"]
```

---

## Monorepo File Structure

```text
├── .github/workflows/
│   ├── ci.yml                              # Build tokens + strict tsc + WCAG & XSS test suite
│   └── figma-tokens-sync.yml               # Figma Variables -> DTCG -> Style Dictionary v4 -> Auto-PR
├── docs/adr/
│   ├── 001-multibrand-token-pipeline.md    # Why 3-tier W3C DTCG + build-time TS themes
│   └── 002-froala-webview-security.md      # Static WebView shell + debounced bridge + XSS allowlist
├── packages/
│   ├── tokens/                             # @ds/tokens — Zero React runtime dependencies
│   │   ├── scripts/
│   │   │   ├── sync-figma-variables.mjs    # Figma REST API (/v1/files/:key/variables/local) -> DTCG
│   │   │   └── build-tokens.mjs            # Style Dictionary v4 ESM multi-brand compiler
│   │   └── src/
│   │       ├── core/primitives.tokens.json # Tier 1: Brand-agnostic primitives ($value, $type)
│   │       └── brands/{brand-a,brand-b,brand-c}/{light,dark}.tokens.json # Tier 2 & 3: Semantic tokens
│   └── ui/                                 # @ds/ui — Strict peerDependencies (no duplicate singletons)
│       ├── src/
│       │   ├── theme/ThemeProvider.tsx     # Brand x Mode context + memoized useThemedStyles()
│       │   ├── atoms/Text.tsx              # RN 0.88 Variable Fonts + Dynamic Type allowFontScaling
│       │   ├── atoms/Button.tsx            # Compile-time TS discriminated union forcing a11y labels
│       │   ├── molecules/TextField.tsx     # >=48dp touch target + polite live-region error announce
│       │   ├── organisms/DismissibleSheet.tsx # Reanimated v4 + Gesture.Pan + worklets scheduleOnRN
│       │   ├── organisms/FroalaRichTextEditor.tsx # React.memo static WebView + theme sync + sanitizer
│       │   ├── templates/FormScreenTemplate.tsx   # Router-agnostic Atomic Design screen skeleton
│       │   └── utils/{sanitizeHtml.ts,contrast.ts} # Allowlist XSS sanitizer & WCAG 2.1 contrast math
│       └── __tests__/
│           ├── sanitizeHtml.test.mjs       # Verifies XSS neutralization & safe markup retention
│           └── tokensAndA11y.test.mjs      # Verifies 6 themes, >=48dp targets & >=4.5:1 AA contrast
└── apps/demo/                              # Storybook RN v8/v9 global decorator + Demo Host App
    ├── .storybook/preview.tsx
    ├── stories/Button.stories.tsx
    └── App.tsx
```

---

## Key Architectural Highlights

### 1. Automated Figma Variables Sync (`.github/workflows/figma-tokens-sync.yml`)
Two enterprise workflows are supported seamlessly:
- **Figma Enterprise REST API (`GET /v1/files/:key/variables/local`):** Triggered via Figma webhook (`repository_dispatch: figma_variables_published`), manual dispatch, or scheduled drift checks. `sync-figma-variables.mjs` translates Figma collections, modes, and `VARIABLE_ALIAS` links into **W3C DTCG** `.tokens.json` files, runs **Style Dictionary v4**, validates **WCAG 2.1 AA contrast (`>= 4.5:1`)** across all `3 brands × 2 modes`, and opens an automated Pull Request.
- **Figma Professional / Org (`Tokens Studio` / DTCG Git Push):** Designers push DTCG JSON branches directly from Figma; `ci.yml` runs the exact same Style Dictionary v4 + TypeScript + WCAG contrast gate on the PR.

### 2. Froala WebView + Allowlist HTML Sanitization (`FroalaRichTextEditor.tsx` & `sanitizeHtml.ts`)
- **Zero-Flicker Static Shell:** `source={{ html: STATIC_FROALA_HTML }}` is wrapped in `React.memo` so typing never reloads the document or resets the cursor.
- **Safe Bidirectional Bridge:** Outbound keystrokes are debounced (`200ms`) inside the WebView; inbound updates use `JSON.stringify(...)` escaping with trailing `; true;` and push live semantic brand/dark-mode tokens into `:root` CSS variables.
- **Defense-in-Depth XSS Sanitization:** `sanitizeFroalaHtml()` strips `<script>`, `<iframe>`, `<svg>`, `<style>`, comments, and all `on*` attributes, and decodes HTML entities/control characters before checking URL protocols (`https://` / `mailto:` only, auto-adding `rel="noopener noreferrer"`).

### 3. React Native 0.88, Reanimated v4 & Compile-Time Accessibility
- **RN 0.88 Alignment:** Root-only imports, **Variable Fonts** per brand (`fontFamilyVariable`), and **W3C `EventTarget`** capture/bubbling semantics (React 19.3).
- **Reanimated v4 + `react-native-worklets`:** UI-thread `Gesture.Pan()` worklets jump back to JS via `scheduleOnRN(onDismiss)` and honor OS Reduce Motion (`useReducedMotion()`).
- **VoiceOver & TalkBack Enforced by TypeScript:** `<Button iconOnly />` uses a discriminated union that fails `tsc` at compile time if `accessibilityLabel` is omitted, exposes `accessibilityState={{ disabled, busy }}`, keeps `allowFontScaling={true}` with `minHeight: 48`, and traps modal focus (`accessibilityViewIsModal`).

---

## Quick Verification Commands

```bash
npm install
npm run build:tokens   # Compiles 3 brands x (light, dark) via Style Dictionary v4
npm run typecheck      # Strict TypeScript check across tokens, UI & Storybook demo
npm test               # Runs XSS sanitizer, Figma DTCG sync & WCAG 2.1 AA contrast tests
```
