# Hilos — React Native 0.88 Multi-Brand Design System

Production-grade reference monorepo (`br1gonzales/hilos`) for a **~45-component reusable React Native 0.88 UI library** supporting **3+ brands (Light & Dark modes)**, **1-click Figma Variables → GitHub Actions sync (Free, Pro, Org & Enterprise)**, **automated PR delivery to any consuming app repo** (using [`br1gonzales/kipu`](https://github.com/br1gonzales/kipu) as an example consumer), **Froala WebView with allowlist HTML sanitization**, **Reanimated v4 + Gesture Handler v2**, **Storybook RN v8/v9**, and **VoiceOver / TalkBack accessibility**.

---

## End-to-End Automated Flow

```mermaid
flowchart LR
    Figma["Figma (Free/Pro/Org/Ent)<br/>Local Plugin API"] -->|"Save & Push button<br/>repository_dispatch"| Sync["hilos: figma-tokens-sync.yml<br/>W3C DTCG -> Style Dictionary v4"]
    Sync -->|"WCAG >= 4.5:1 + Strict TS"| PR1["Auto-PR in hilos<br/>Review & Merge"]
    PR1 -->|"push to main"| Dist["hilos: sync-to-kipu.yml<br/>Pack @ds/tokens & @ds/ui"]
    Dist -->|"Auto-PR via PAT"| Consumer["Any Consuming App Repo<br/>(e.g., kipu, retail-app, web-app)"]
    Consumer -->|"Consumer CI green"| Merge["Review & Merge<br/>Zero Manual Copying"]
```

---

## Monorepo Structure

```text
├── .github/workflows/
│   ├── ci.yml                               # Build tokens + strict tsc + WCAG & XSS tests
│   ├── figma-tokens-sync.yml                # Figma Plugin/REST -> DTCG -> Style Dictionary v4 -> Auto-PR
│   └── sync-to-kipu.yml                     # Packs @ds/tokens & @ds/ui -> Auto-PR to consuming app repo
├── figma-plugin/                            # Works on Figma Free/Starter (no Enterprise API required!)
│   ├── manifest.json                        # Allows outbound calls to https://api.github.com
│   ├── code.js                              # Seeds Variables + exports W3C DTCG JSON (+ Free 1-mode fallback)
│   └── ui.html                              # 1-click "Save & Push to Hilos" UI (PAT stored locally in Figma)
├── docs/adr/
│   ├── 001-multibrand-token-pipeline.md     # 3-tier W3C DTCG + build-time TS themes
│   └── 002-froala-webview-security.md       # Static WebView shell + debounced bridge + XSS allowlist
├── packages/
│   ├── tokens/                              # @ds/tokens — Zero React runtime dependencies
│   │   ├── scripts/
│   │   │   ├── sync-figma-variables.mjs     # Enterprise Figma REST API -> DTCG
│   │   │   ├── import-plugin-export.mjs     # Plugin API JSON export -> DTCG files
│   │   │   └── build-tokens.mjs             # Style Dictionary v4 ESM multi-brand compiler
│   │   └── src/
│   │       ├── core/primitives.tokens.json  # Tier 1: Brand-agnostic primitives ($value, $type)
│   │       └── brands/{brand-a,brand-b,brand-c}/{light,dark}.tokens.json # Tier 2 & 3: Semantic tokens
│   └── ui/                                  # @ds/ui — Strict peerDependencies (no duplicate singletons)
│       ├── src/
│       │   ├── theme/ThemeProvider.tsx      # Brand x Mode context + memoized useThemedStyles()
│       │   ├── atoms/Text.tsx               # RN 0.88 Variable Fonts + Dynamic Type allowFontScaling
│       │   ├── atoms/Button.tsx             # Compile-time TS discriminated union forcing a11y labels
│       │   ├── molecules/TextField.tsx      # >=48dp touch target + polite live-region error announce
│       │   ├── organisms/DismissibleSheet.tsx # Reanimated v4 + Gesture.Pan + worklets scheduleOnRN
│       │   ├── organisms/FroalaRichTextEditor.tsx # React.memo static WebView + theme sync + sanitizer
│       │   ├── templates/FormScreenTemplate.tsx   # Router-agnostic Atomic Design screen skeleton
│       │   └── utils/{sanitizeHtml.ts,contrast.ts} # Allowlist XSS sanitizer & WCAG 2.1 contrast math
│       └── __tests__/
│           ├── sanitizeHtml.test.mjs        # Verifies XSS neutralization & safe markup retention
│           └── tokensAndA11y.test.mjs       # Verifies 6 themes, >=48dp targets & >=4.5:1 AA contrast
└── apps/demo/                               # Storybook RN v8/v9 global decorator + Demo Host App
    ├── .storybook/preview.tsx
    ├── stories/Button.stories.tsx
    └── App.tsx
```

---

## One-Time Automated Setup (1 Minute)

Create **2 fine-grained GitHub Personal Access Tokens** at **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**:

### 1. Figma Plugin → `hilos` Auto-Push
- **Repository access:** Only select **`br1gonzales/hilos`**
- **Permissions:** **Contents: Read and write** *(required for `repository_dispatch`)*; plus **Actions: Read-only** and **Pull requests: Read-only** so the plugin can poll live Action/PR status and show a clickable PR link right inside Figma.
- Open **Figma Desktop** → **Plugins → Development → Import plugin from manifest…** → select `figma-plugin/manifest.json`
- Open **GitHub Auto-Push Settings** inside the plugin, paste the token, and click **Save Settings Locally** *(saved inside Figma's local `clientStorage`, never committed to Git)*.

### 2. `hilos` → Any Consuming App Auto-PR
- **Repository access:** Only select your consuming app repo(s) (e.g., `br1gonzales/kipu`, or any new product repo)
- **Permissions:** **Contents: Read and write** + **Pull requests: Read and write**
- Save it in `hilos` at **Settings → Security → Secrets and variables → Actions → New repository secret** named **`KIPU_SYNC_TOKEN`** *(direct link: `https://github.com/br1gonzales/hilos/settings/secrets/actions`; note: `sync-to-kipu.yml` gracefully skips with a warning if this secret isn't set yet)*.

### 3. Allow GitHub Actions to Open PRs in `hilos`
- Go to **`hilos` → Settings → Actions → General → Workflow permissions**
- Enable **Read and write permissions**
- Check **Allow GitHub Actions to create and approve pull requests**

---

## How to Connect Any New Consuming App Repo (Not Just `kipu`)

Whether a new squad launches `retail-app`, `checkout-mobile`, or `kipu`:

1. **Initial Setup in the New Repo:**
   - Install `@ds/tokens` and `@ds/ui` — either via the packed tarballs (`npm pack ./packages/tokens` and `npm pack ./packages/ui` placed in `vendor/*.tgz`), **or** in larger orgs via **GitHub Packages** (`@<owner>:registry=https://npm.pkg.github.com`) + Dependabot/Renovate.
   - Ensure the **host app** provides the native `peerDependencies` (`react`, `react-native@0.88.x`, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-worklets`, `react-native-safe-area-context`, `react-native-webview`) so no duplicate native singletons are bundled.
   - Keep app navigation (`React Navigation` / `Expo Router`) and API calls inside the **consuming app**, never inside `@ds/ui`.
   - Wrap the app root in `<ThemeProvider brand="brand-a" mode="light">`.
   - Add a CI workflow (`npm ci && npm run typecheck && npm test`).

2. **Enable Automated PRs From `hilos`:**
   - Give your sync PAT (**`KIPU_SYNC_TOKEN`** or a shared org secret) access to the new repo (**Contents: RW**, **Pull requests: RW**).
   - Duplicate the checkout + `peter-evans/create-pull-request@v7` steps in `.github/workflows/sync-to-kipu.yml` (or switch it to a **`strategy.matrix.consumer`** list of repos!):
     ```yaml
     strategy:
       matrix:
         consumer:
           - br1gonzales/kipu
           - br1gonzales/another-app
     ```
   - Point `repository: ${{ matrix.consumer }}` — now every token or UI update merged to `hilos/main` automatically opens a tested Pull Request in **every connected app repo** with zero manual file copying!

---

## Everyday Designer → Developer Workflow

1. **Figma Free / Starter:** Open your Figma file in **Figma Desktop**, run **Hilos - Multi-Brand Design System**, click **1. Seed Variables** (once), edit colors in **Local Variables**, then click **3. Save & Push to Hilos**.
   - *Figma Enterprise alternative:* Webhook triggers `repository_dispatch: figma_variables_published` calling `GET /v1/files/:file_key/variables/local` via `FIGMA_TOKEN` & `FIGMA_FILE_KEY` secrets.
   - *Figma Pro / Org alternative:* Push DTCG JSON branches via **Tokens Studio**.
2. **`hilos` automatically validates & opens a PR:** Runs Style Dictionary v4, checks **WCAG 2.1 AA contrast (`≥ 4.5:1`)** across all 6 `brand × mode` themes, and runs strict TypeScript + XSS tests.
3. **Merge in `hilos` → Consumer PRs open automatically:** `sync-to-kipu.yml` packs fresh `@ds/tokens` & `@ds/ui` tarballs and opens PRs in connected consumer repos (e.g., `kipu`).
4. **Consumer CI runs green → Merge:** Zero raw hex edits required in product screens!

---

## Local Verification Commands

```bash
npm install
npm run import:figma -- path/to/figma-export.json  # Optional: import Plugin API JSON locally
npm run build:tokens                               # Compiles 3 brands x (light, dark) via Style Dictionary v4
npm run typecheck                                  # Strict TypeScript check across tokens, UI & Storybook demo
npm test                                           # Runs XSS sanitizer, Figma DTCG sync & WCAG 2.1 AA tests
```
