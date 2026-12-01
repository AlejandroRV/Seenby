# Architecture

Seenby is a Manifest V3 extension built with [WXT](https://wxt.dev), React and TypeScript. It has no backend.

## Layout

```
src/
  core/         Pure logic. No browser extension APIs, no React. Fully unit tested.
  extension/    The only code that talks to chrome.* APIs.
  ui/           The design system: tokens and components. Knows nothing about Seenby's data.
  panel/        The side panel app: views that combine core data with ui components.
  entrypoints/  What WXT turns into extension files (background, sidepanel, styleguide).
```

The dependency rule is one-way: `panel` may import from `core`, `extension` and `ui`; those three never import from `panel` or from each other, except that `extension` uses types from `core`.

## Data flow

```
toolbar click
   │  grants activeTab, opens the side panel
   ▼
extension/collect.ts ── injects collectInPage() into the tab
   │                    reads <head>, fetches the server HTML and well-known files
   ▼
PageCapture            raw strings only, nothing parsed yet
   │
   ▼
core/analyze.ts ────── parseHead() on both the rendered head and the server HTML
   │                   resolveAll() per platform, robots report, discovery, JSON-LD
   ▼
Analysis
   │
   ├─▶ core/validate.ts ─▶ Issue[]      (plus the measured preview image)
   ├─▶ core/report.ts ───▶ fix prompt   (Markdown)
   └─▶ panel/views/*                    Previews, Agents, Tags, Issues
```

### Why capture and analysis are separate

The injected function is serialised by `chrome.scripting.executeScript`, so it cannot import anything. Keeping it to "collect strings" means all real logic lives in `core`, where it can be tested with jsdom and reused later (a CLI or a web page could feed it the same `PageCapture`).

### Why the server HTML matters

Social preview crawlers and most AI crawlers do not run JavaScript. `Analysis.crawlerView` is therefore the server HTML when it can be fetched, and every preview and rule is judged against it. The rendered head is used for the Tags view and to detect tags that only exist after scripts run (`jsOnlyKeys`).

The server HTML is fetched from inside the page without cookies. This approximates an anonymous crawler, but it is not identical: a site may serve bots different HTML based on user agent or IP address.

## Permissions model

Seenby asks for `activeTab` rather than access to all sites. Clicking the toolbar icon grants access to the current tab until it navigates. When the panel is open and the tab changes to a page Seenby has no access to, the panel shows a prompt instead of failing silently. "Follow me" requests the optional `<all_urls>` permission so inspection continues automatically.

## Running outside the extension

`extension/collect.ts` returns a demo capture (`extension/demo.ts`) when `chrome.scripting` is unavailable. This lets the panel run as an ordinary web page for UI work and screenshots.

## Adding things

- **A platform:** see [platforms.md](platforms.md).
- **A validation rule:** add it to `core/validate.ts` with a stable `id`, and a test in `core/core.test.ts`. Give it a `fix` if the user can act on it; rules with a fix are included in the fix prompt.
- **An AI crawler:** add its documented user-agent token to `AI_CRAWLERS` in `core/agents.ts`.
- **A discovery file:** add it to `DISCOVERY_FILES` in `core/agents.ts`. It is fetched automatically, and must be listed in [PRIVACY.md](../PRIVACY.md).
