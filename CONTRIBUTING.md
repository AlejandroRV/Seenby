# Contributing

Thanks for helping. Bug reports, platform corrections and pull requests are all welcome.

## Setup

```sh
pnpm install
pnpm dev
```

Node 22+ and pnpm are required. See the [README](README.md#develop) for the other scripts.

## Before you open a pull request

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

CI runs the same four commands.

- Logic in `src/core` needs a test. It is pure TypeScript, so tests are quick to write.
- UI changes should use existing components and tokens. If you need a new one, add it to `src/ui`, show it in the styleguide page and describe it in [docs/design-system.md](docs/design-system.md).
- If you change how a platform resolves a value, update [docs/platforms.md](docs/platforms.md) and say in the pull request how you verified the behaviour (a link to the platform's documentation, or a description of what you observed).

## Commits

This project uses [Conventional Commits](https://www.conventionalcommits.org). A git hook checks every commit message.

```
<type>(<optional scope>): <summary in the imperative, lower case, no full stop>
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.

Scopes used so far: `core`, `ui`, `panel`, `extension`.

```
feat(core): add Telegram preview rules
fix(panel): keep the footer visible when the issue list is long
docs: explain how to add a platform
```

Mark a breaking change with `!` after the type or a `BREAKING CHANGE:` footer.

## Security

Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md), not in a public issue.

## Reporting a wrong preview

Platforms change their link cards without notice. If a Seenby preview does not match the real thing, open a "Wrong preview" issue with the URL, a screenshot of the real card and the platform. That is the most useful kind of report this project can get.
