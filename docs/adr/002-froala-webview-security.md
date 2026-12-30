# ADR 002: Static-Shell Froala WebView Architecture & Allowlist HTML Sanitization

- **Status:** Accepted
- **Date:** 2026-12-28

## Context
Froala WYSIWYG does not render natively onto React Native Fabric views and must run inside `react-native-webview`. Naive WebView integrations suffer from white-flash reloads on state updates, cursor resets, JS bridge keystroke lag, iOS focus auto-zoom, theme mismatch in dark mode, and Cross-Site Scripting (XSS) from unsanitized HTML payloads.

## Decision
1. **Immutable HTML Shell + `React.memo`:** `source={{ html: STATIC_FROALA_HTML }}` never interpolates React state. Content and theme updates cross via JSON-escaped `injectJavaScript(...)` ending in `; true;`.
2. **Debounced Typed Bridge (`postMessage`):** Keystroke `CONTENT_CHANGED` events are debounced (200ms) inside the WebView and flushed immediately on `blur`.
3. **Live Multi-Brand Theme Sync:** Active `@ds/tokens` semantic colors push directly into `:root` CSS custom properties (`--ds-bg`, `--ds-fg`, `--ds-border`, `--ds-accent`) without reloading the document.
4. **Strict Allowlist HTML Sanitization (`sanitizeFroalaHtml`):**
   - Strips dangerous container tags and inner bodies (`<script>`, `<iframe>`, `<svg>`, `<style>`, `<object>`, `<form>`).
   - Removes all `on*` event handlers and inline `style` attributes.
   - Decodes HTML entities and strips control characters before validating URL protocols (`https://`, `http://`, `mailto:` on `<a href>` with forced `rel="noopener noreferrer"`; `https://` only on `<img src>`).

## Consequences
- Smooth 60fps typing with zero cursor resets and seamless Brand A/B/C + Light/Dark switching.
- Defense-in-depth against stored/reflected XSS before rich-text HTML ever enters application state or backend APIs.
