import type { PageCapture } from '../core/types';

const origin = typeof location === 'undefined' ? 'https://example.com' : location.origin;
const text = (body: string, contentType = 'text/plain') => ({ status: 200, contentType, body });

const serverHead = `
<title>Field notes on link previews, and why yours is probably broken | Example Journal</title>
<meta name="description" content="A practical look at how social networks build link previews from Open Graph tags, where the fallbacks differ, and how to test them.">
<link rel="canonical" href="https://example.com/journal/link-previews">
<link rel="icon" href="${origin}/icon/32.png">
<meta property="og:site_name" content="Example Journal">
<meta property="og:title" content="Field notes on link previews">
<meta property="og:description" content="How social networks build link previews, where the fallbacks differ, and how to test them.">
<meta property="og:image" content="${origin}/demo-og.svg">
<meta property="og:type" content="article">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Article","headline":"Field notes on link previews"}</script>
`;

/**
 * A made-up page with a realistic mix of problems. It is used when the panel
 * is opened outside the extension (local development and the test suite).
 */
export const demoCapture: PageCapture = {
  url: 'https://example.com/journal/link-previews?utm_source=demo',
  lang: 'en',
  renderedHead: `${serverHead}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Field notes on link previews">`,
  rawHtml: text(
    `<!doctype html><html lang="en"><head>${serverHead}</head><body></body></html>`,
    'text/html',
  ),
  markdown: text('<!doctype html><html></html>', 'text/html'),
  files: {
    '/robots.txt': text(
      'User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nUser-agent: CCBot\nDisallow: /\n\nContent-Signal: search=yes, ai-train=no\nSitemap: https://example.com/sitemap-index.xml\n',
    ),
    '/llms.txt': text('# Example Journal\n\n> Notes on building for the web.\n'),
    '/llms-full.txt': { status: 404, contentType: 'text/html', body: '' },
    '/sitemap.xml': { status: 404, contentType: 'text/html', body: '' },
    '/.well-known/agent-card.json': { status: 404, contentType: 'text/html', body: '' },
    '/.well-known/mcp/server-card.json': { status: 404, contentType: 'text/html', body: '' },
  },
};
