<img src="assets/logo.svg" width="72" height="72" alt="Seenby logo">

# Seenby

See how your page is seen by social networks and AI agents.

Seenby is a Chrome extension that opens in the side panel and inspects the page you are on. It draws the link preview each platform would show, explains which tag every value came from, and checks what AI crawlers and agents can read. Everything runs in your browser; nothing is sent to a server.

> Status: early development (v0.1). Not yet on the Chrome Web Store.

## What it does

- **Previews.** Link cards for X, Facebook, LinkedIn, Slack, Discord, WhatsApp and Google results.
- **Resolved tags.** For each platform, the fallback chain it follows (for example `twitter:title`, then `og:title`) and which source won.
- **Server HTML vs rendered page.** Preview crawlers do not run JavaScript. Seenby fetches the HTML your server sends and flags tags that only exist after scripts run.
- **Agents.** What `robots.txt` says to 14 AI crawlers for the current path, content signals, the robots meta tag, `llms.txt`, sitemap, agent cards, a Markdown version of the page, and JSON-LD.
- **Tags.** Every tag in the `<head>`, grouped, with copy buttons.
- **Issues.** Problems ranked by severity, each with a fix.
- **Copy fix prompt.** A Markdown brief of the problems, ready to paste into a coding agent.

## Install from source

Requires Node 22+ and pnpm.

```sh
pnpm install
pnpm build
```

Then open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and select `.output/chrome-mv3`. Click the Seenby icon on any website to open the panel.

## Develop

```sh
pnpm dev        # launches Chrome with the extension and hot reload
pnpm test       # unit tests
pnpm lint       # Biome lint and format check
pnpm typecheck
```

The panel also runs as a plain web page with demo data, which is the quickest way to work on the UI. With `pnpm dev` running, open:

- `http://localhost:3000/sidepanel.html` for the panel (add `#agents`, `#tags` or `#issues` to open a view)
- `http://localhost:3000/styleguide.html` for the design system

## Permissions

| Permission           | Why                                                                  |
| -------------------- | -------------------------------------------------------------------- |
| `activeTab`          | Read the page you are on, only after you click the Seenby icon.      |
| `scripting`          | Run the script that reads the page's `<head>`.                       |
| `sidePanel`          | Show the interface in the side panel.                                |
| All sites (optional) | Only if you choose "Follow me", so the panel keeps up as you browse. |

See [PRIVACY.md](PRIVACY.md) for exactly which requests Seenby makes.

## Documentation

- [Architecture](docs/architecture.md): how the code is organised and how data flows.
- [Design system](docs/design-system.md): tokens, components and the rules for using them.
- [Platform rules](docs/platforms.md): how each preview is resolved, and how to add a platform.
- [Contributing](CONTRIBUTING.md): setup, commit conventions and pull requests.

## License

[MIT](LICENSE)
