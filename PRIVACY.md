# Privacy

Seenby has no server, no account, no analytics and no tracking. It does not collect, store or transmit anything about you or the pages you visit.

## What it reads

When you inspect a page, Seenby reads that page's `<head>` and makes these requests **from the page, to the page's own site**, without cookies:

- the page itself, twice: once as HTML and once asking for Markdown
- `/robots.txt`, `/llms.txt`, `/llms-full.txt`, `/sitemap.xml`
- `/.well-known/agent-card.json` and `/.well-known/mcp/server-card.json`

The side panel also loads the page's preview image and icon in order to draw the previews and measure the image.

The results stay in the side panel's memory and are discarded when you close it or move to another page.

## When it runs

By default Seenby only inspects a page after you click its toolbar icon. If you choose "Follow me", you grant access to all sites and Seenby inspects each page you open while the panel is open. You can withdraw that at any time in `chrome://extensions` under the extension's site access settings.

## Clipboard

Seenby writes to the clipboard only when you press a copy button. It never reads the clipboard.
