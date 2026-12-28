import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeFroalaHtml } from '../src/utils/sanitizeHtml.ts';

test('preserves clean Froala formatting tags and adds rel="noopener noreferrer" to safe links', () => {
  const input =
    '<p>Hola <strong>Bruno</strong>, revisa <a href="https://multiplica.com/docs" onclick="steal()">la guía</a> y <em>tokens</em>.</p>';
  const output = sanitizeFroalaHtml(input);

  assert.equal(
    output,
    '<p>Hola <strong>Bruno</strong>, revisa <a href="https://multiplica.com/docs" rel="noopener noreferrer">la guía</a> y <em>tokens</em>.</p>'
  );
});

test('strips <script>, <iframe>, <svg>, <style> and HTML comments completely including inner payloads', () => {
  const xss =
    '<!-- secret --><p>Visible</p><script>window.ReactNativeWebView.postMessage("pwn")</script><iframe src="https://evil.tld"></iframe><svg onload="alert(1)"><circle /></svg><style>body{display:none}</style>';
  assert.equal(sanitizeFroalaHtml(xss), '<p>Visible</p>');
});

test('neutralizes event handlers and drops <img> tags with non-HTTPS or javascript: sources', () => {
  const dirty =
    '<p><img src="x" onerror="alert(1)" /><img src="https://cdn.example.com/banner.png" alt="Banner" onload="evil()" /></p>';
  assert.equal(
    sanitizeFroalaHtml(dirty),
    '<p><img src="https://cdn.example.com/banner.png" alt="Banner" /></p>'
  );
});

test('defeats entity-encoded and control-char obfuscated javascript: and data: URIs', () => {
  const obfuscated =
    '<a href="java&#x09;script:alert(document.cookie)">Click 1</a> | <a href="&#106;&#97;vascript&colon;evil()">Click 2</a> | <a href="data:text/html,<script>alert(1)</script>">Click 3</a>';
  const out = sanitizeFroalaHtml(obfuscated);

  assert.ok(!out.includes('javascript'), `Leaked javascript protocol: ${out}`);
  assert.ok(!out.includes('data:'), `Leaked data protocol: ${out}`);
  assert.equal(out, '<a>Click 1</a> | <a>Click 2</a> | <a>Click 3</a>');
});
