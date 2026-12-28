import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Linking, Platform, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { sanitizeFroalaHtml } from '../utils/sanitizeHtml.ts';

export interface FroalaRichTextEditorProps {
  initialHtml?: string;
  onChangeSanitizedHtml: (cleanHtml: string) => void;
  onRequestNativeImagePicker?: (insertImageUrl: (httpsUrl: string) => void) => void;
  minHeight?: number;
}

type BridgeMessage =
  | { type: 'READY' }
  | { type: 'CONTENT_CHANGED'; html: string }
  | { type: 'HEIGHT_CHANGED'; height: number }
  | { type: 'OPEN_IMAGE_PICKER' };

/**
 * Static HTML shell — NEVER interpolate dynamic React state into `source={{ html }}`!
 * Doing so forces WebView to reload the entire document, flashing white and resetting the cursor.
 */
const STATIC_FROALA_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    :root {
      --ds-bg: #FFFFFF;
      --ds-fg: #0F172A;
      --ds-border: #E2E8F0;
      --ds-accent: #1D4ED8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 12px;
      background: var(--ds-bg);
      color: var(--ds-fg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 16px; /* >=16px prevents iOS WKWebView auto-zoom on focus */
    }
    #editor {
      min-height: 160px;
      outline: none;
    }
    a { color: var(--ds-accent); }
  </style>
</head>
<body>
  <div id="editor" contenteditable="true" role="textbox" aria-multiline="true"></div>
  <script>
    (function () {
      var editorEl = document.getElementById('editor');
      var timer = null;

      function post(payload) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }

      function emitHeight() {
        post({ type: 'HEIGHT_CHANGED', height: Math.max(180, document.body.scrollHeight + 16) });
      }

      // Exposed RPCs called safely from React Native via JSON.stringify-escaped injectJavaScript
      window.__setThemeVars = function (vars) {
        var root = document.documentElement.style;
        root.setProperty('--ds-bg', vars.bg);
        root.setProperty('--ds-fg', vars.fg);
        root.setProperty('--ds-border', vars.border);
        root.setProperty('--ds-accent', vars.accent);
      };

      window.__setHtml = function (safeHtml) {
        // If Froala JS bundle is loaded locally, call froalaInstance.html.set(safeHtml)
        editorEl.innerHTML = safeHtml;
        emitHeight();
      };

      window.__insertImage = function (httpsUrl) {
        var img = document.createElement('img');
        img.src = httpsUrl;
        img.style.maxWidth = '100%';
        editorEl.appendChild(img);
        emitHeight();
        post({ type: 'CONTENT_CHANGED', html: editorEl.innerHTML });
      };

      // Debounce keystrokes (200ms) so bridge serialization never lags 60fps typing
      editorEl.addEventListener('input', function () {
        emitHeight();
        clearTimeout(timer);
        timer = setTimeout(function () {
          post({ type: 'CONTENT_CHANGED', html: editorEl.innerHTML });
        }, 200);
      });

      editorEl.addEventListener('blur', function () {
        clearTimeout(timer);
        post({ type: 'CONTENT_CHANGED', html: editorEl.innerHTML });
      });

      post({ type: 'READY' });
    })();
  </script>
</body>
</html>`;

/**
 * Production Froala / Rich-Text WebView Organism
 * 1. Memoized static `source={{ html }}` -> zero reload flicker or cursor jump.
 * 2. Live multi-brand & dark-mode CSS custom property sync via `useTheme()`.
 * 3. `JSON.stringify` escaping on all `injectJavaScript` calls + trailing `; true;`.
 * 4. Strict allowlist HTML sanitization (`sanitizeFroalaHtml`) on both inbound and outbound HTML.
 */
export const FroalaRichTextEditor = React.memo(function FroalaRichTextEditor({
  initialHtml = '',
  onChangeSanitizedHtml,
  onRequestNativeImagePicker,
  minHeight = 200,
}: FroalaRichTextEditorProps) {
  const theme = useTheme();
  const webViewRef = useRef<WebView | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [editorHeight, setEditorHeight] = useState(minHeight);

  // Sync Brand A/B/C + Light/Dark tokens into WebView CSS variables without reloading the page
  useEffect(() => {
    if (!isReady) return;
    const payload = JSON.stringify({
      bg: theme.color.surface.elevated,
      fg: theme.color.text.primary,
      border: theme.color.surface.border,
      accent: theme.color.action.primary,
    });
    webViewRef.current?.injectJavaScript(`window.__setThemeVars(${payload}); true;`);
  }, [isReady, theme]);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data) as BridgeMessage;
        if (msg.type === 'READY') {
          setIsReady(true);
          const cleanInitial = sanitizeFroalaHtml(initialHtml);
          webViewRef.current?.injectJavaScript(
            `window.__setHtml(${JSON.stringify(cleanInitial)}); true;`
          );
        } else if (msg.type === 'CONTENT_CHANGED') {
          onChangeSanitizedHtml(sanitizeFroalaHtml(msg.html));
        } else if (msg.type === 'HEIGHT_CHANGED') {
          setEditorHeight(Math.max(minHeight, msg.height));
        } else if (msg.type === 'OPEN_IMAGE_PICKER' && onRequestNativeImagePicker) {
          onRequestNativeImagePicker((httpsUrl: string) => {
            if (!httpsUrl.startsWith('https://')) return;
            webViewRef.current?.injectJavaScript(
              `window.__insertImage(${JSON.stringify(httpsUrl)}); true;`
            );
          });
        }
      } catch {
        // Ignore malformed non-JSON messages from browser extensions/injected scripts
      }
    },
    [initialHtml, minHeight, onChangeSanitizedHtml, onRequestNativeImagePicker]
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View
        style={{
          height: editorHeight,
          borderRadius: theme.radius.md,
          borderWidth: 1,
          borderColor: theme.color.surface.border,
          overflow: 'hidden',
          backgroundColor: theme.color.surface.elevated,
        }}
      >
        <WebView
          ref={webViewRef}
          source={{ html: STATIC_FROALA_HTML }}
          originWhitelist={['about:blank']}
          javaScriptEnabled={true}
          scrollEnabled={false}
          keyboardDisplayRequiresUserAction={false}
          onMessage={handleMessage}
          onShouldStartLoadWithRequest={(req) => {
            // Allow initial inline HTML load; open external links safely in OS browser
            if (req.url === 'about:blank' || req.url.startsWith('data:text/html')) {
              return true;
            }
            if (req.url.startsWith('https://') || req.url.startsWith('mailto:')) {
              void Linking.openURL(req.url);
            }
            return false;
          }}
        />
      </View>
    </KeyboardAvoidingView>
  );
});
