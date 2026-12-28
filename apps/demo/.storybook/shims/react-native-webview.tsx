import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react';

export interface WebViewMessageEvent {
  nativeEvent: { data: string };
}

export interface WebViewProps {
  source: { html: string } | { uri: string };
  onMessage?: (event: WebViewMessageEvent) => void;
  style?: Record<string, unknown>;
}

/**
 * Web iframe shim for `react-native-webview`
 * Bridges `window.ReactNativeWebView.postMessage` <-> `onMessage` and supports `injectJavaScript(...)`
 * so `FroalaRichTextEditor` runs interactively inside Storybook!
 */
export const WebView = React.forwardRef<{ injectJavaScript: (script: string) => void }, WebViewProps>(
  function WebViewShim({ source, onMessage }, ref) {
    const iframeRef = useRef<HTMLIFrameElement | null>(null);
    const channelId = useMemo(() => `wv-${Math.random().toString(36).slice(2, 9)}`, []);

    const patchedHtml = useMemo(() => {
      if (!('html' in source)) return '';
      const bridgeScript = `<script>
        window.ReactNativeWebView = {
          postMessage: function(data) {
            window.parent.postMessage({ __rnWebViewId: '${channelId}', data: String(data) }, '*');
          }
        };
      </script>`;
      return source.html.replace('<head>', `<head>${bridgeScript}`);
    }, [source, channelId]);

    useEffect(() => {
      const handler = (event: MessageEvent) => {
        if (event.data && event.data.__rnWebViewId === channelId) {
          onMessage?.({ nativeEvent: { data: event.data.data } });
        }
      };
      window.addEventListener('message', handler);
      return () => window.removeEventListener('message', handler);
    }, [channelId, onMessage]);

    useImperativeHandle(ref, () => ({
      injectJavaScript(script: string) {
        try {
          const win = iframeRef.current?.contentWindow as (Window & { eval: (code: string) => unknown }) | null;
          win?.eval(script);
        } catch (err) {
          console.warn('WebView shim injectJavaScript failed:', err);
        }
      },
    }));

    return (
      <iframe
        ref={iframeRef}
        title="Froala Rich Text WebView Preview"
        srcDoc={patchedHtml}
        sandbox="allow-scripts allow-same-origin"
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
        }}
      />
    );
  }
);
