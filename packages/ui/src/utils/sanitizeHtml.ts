/**
 * Strict Allowlist HTML Sanitizer for Froala Rich-Text WebView Payloads
 *
 * Why allowlist > blacklist:
 *   Rich-text HTML leaves the WebView over `postMessage` and may later render in other clients.
 *   Blacklisting `<script>` alone fails against `<img src=x onerror=...>`, `<a href="java&#x09;script:...">`,
 *   `<svg onload=...>`, `<iframe srcdoc=...>`, or CSS `style` attacks.
 *
 * Policy:
 *   1. Strip dangerous container tags AND their entire inner body (`script`, `style`, `iframe`, `svg`, `math`, `object`, `embed`, `form`, etc.).
 *   2. Remove HTML comments.
 *   3. Keep ONLY approved formatting tags (`p`, `br`, `strong`, `b`, `em`, `i`, `u`, `s`, `sub`, `sup`,
 *      `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `h1`-`h4`, `a`, `img`, `span`).
 *   4. Strip ALL attributes except `href` on `<a>` (`https:`, `http:`, `mailto:` only -> auto-adds `rel="noopener noreferrer"`)
 *      and `src` / `alt` on `<img>` (`https:` only). Decodes HTML entities before protocol validation to defeat obfuscation.
 */

const DANGEROUS_CONTAINER_TAGS = [
  'script',
  'style',
  'iframe',
  'object',
  'embed',
  'applet',
  'svg',
  'math',
  'form',
  'meta',
  'link',
  'base',
  'template',
  'noscript',
];

const VOID_TAGS = new Set(['br', 'img']);

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'sub',
  'sup',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
  'h1',
  'h2',
  'h3',
  'h4',
  'a',
  'img',
  'span',
]);

function decodeEntitiesForProtocolCheck(raw: string): string {
  return raw
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex: string) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#([0-9]+);?/g, (_, dec: string) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&colon;/gi, ':')
    .replace(/&tab;/gi, '\t')
    .replace(/&newline;/gi, '\n')
    .replace(/[\u0000-\u0020]+/g, '')
    .toLowerCase();
}

function isSafeUrl(rawUrl: string, allowedProtocols: readonly string[]): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  const normalized = decodeEntitiesForProtocolCheck(trimmed);
  return allowedProtocols.some((proto) => normalized.startsWith(proto));
}

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function extractSafeAttributes(tagName: string, rawAttrs: string): string {
  if (tagName !== 'a' && tagName !== 'img') return '';

  const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/g;
  const kept: string[] = [];
  let hasSafeHref = false;
  let hasSafeSrc = false;

  let match: RegExpExecArray | null;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const attrName = (match[1] ?? '').toLowerCase();
    const attrVal = match[2] ?? match[3] ?? match[4] ?? '';

    if (attrName.startsWith('on')) continue;

    if (tagName === 'a' && attrName === 'href') {
      if (isSafeUrl(attrVal, ['https://', 'http://', 'mailto:'])) {
        kept.push(`href="${escapeAttr(attrVal.trim())}"`);
        hasSafeHref = true;
      }
    } else if (tagName === 'img' && attrName === 'src') {
      if (isSafeUrl(attrVal, ['https://'])) {
        kept.push(`src="${escapeAttr(attrVal.trim())}"`);
        hasSafeSrc = true;
      }
    } else if (tagName === 'img' && attrName === 'alt') {
      kept.push(`alt="${escapeAttr(attrVal)}"`);
    }
  }

  if (tagName === 'a' && hasSafeHref) {
    kept.push('rel="noopener noreferrer"');
  }
  if (tagName === 'img' && !hasSafeSrc) {
    return '__DROP_TAG__';
  }

  return kept.length > 0 ? ' ' + kept.join(' ') : '';
}

export function sanitizeFroalaHtml(dirtyHtml: string): string {
  if (!dirtyHtml) return '';

  let cleaned = dirtyHtml.replace(/<!--[\s\S]*?-->/g, '');

  // Strip dangerous container tags along with their full inner payload
  for (const badTag of DANGEROUS_CONTAINER_TAGS) {
    const pairedRe = new RegExp(`<${badTag}\\b[^>]*>[\\s\\S]*?<\\/${badTag}\\s*>`, 'gi');
    const orphanRe = new RegExp(`<\\/?${badTag}\\b[^>]*>`, 'gi');
    cleaned = cleaned.replace(pairedRe, '').replace(orphanRe, '');
  }

  // Filter remaining tags through strict allowlist & attribute sanitizer
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)\b([^>]*)>/g, (full, rawName: string, rawAttrs: string) => {
    const tag = rawName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';

    const isClosing = full.startsWith('</');
    if (isClosing) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const safeAttrs = extractSafeAttributes(tag, rawAttrs ?? '');
    if (safeAttrs === '__DROP_TAG__') return '';

    return VOID_TAGS.has(tag) ? `<${tag}${safeAttrs} />` : `<${tag}${safeAttrs}>`;
  });

  return cleaned.trim();
}
