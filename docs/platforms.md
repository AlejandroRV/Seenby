# Platform rules

Each platform is described as data in [`src/core/platforms.ts`](../src/core/platforms.ts): for every field it shows, the ordered list of sources it tries. The first source with a value wins.

| Platform | Title                                  | Description                                            | Image                                            | Notes                                                     |
| -------- | -------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ | --------------------------------------------------------- |
| X        | `twitter:title`, `og:title`            | `twitter:description`, `og:description`                | `twitter:image`, `twitter:image:src`, `og:image` | Layout from `twitter:card`.                               |
| Facebook | `og:title`, `<title>`                  | `og:description`, `description`                        | `og:image:secure_url`, `og:image`                |                                                           |
| LinkedIn | `og:title`, `<title>`                  | not shown                                              | `og:image`                                       |                                                           |
| Slack    | `og:title`, `twitter:title`, `<title>` | `og:description`, `twitter:description`, `description` | `og:image`, `twitter:image`                      | Large image when `twitter:card` is `summary_large_image`. |
| Discord  | `og:title`, `twitter:title`, `<title>` | `og:description`, `twitter:description`, `description` | `og:image`, `twitter:image`                      | Large image when `twitter:card` is `summary_large_image`. |
| WhatsApp | `og:title`, `<title>`                  | `og:description`, `description`                        | `og:image`                                       |                                                           |
| Google   | `<title>`, `og:title`                  | `description`, `og:description`                        | none                                             | Address from the canonical link.                          |

## How accurate is this?

Treat the previews as a close approximation, not a guarantee.

- X and Facebook document their tags. The other chains are based on observed behaviour, which platforms change without notice.
- The cards imitate each platform's layout but are not pixel-exact, and they show one variant per platform (for example, LinkedIn's compact card).
- Platforms cache previews. A fix may not appear until the platform re-fetches the page.
- Google rewrites titles and descriptions when it judges them unhelpful. The preview shows what you asked for.
- Text is truncated with CSS line limits rather than exact character counts, except for Google, where the common 60 and 160 character guidance is used.

If a preview is wrong, please [open an issue](../CONTRIBUTING.md#reporting-a-wrong-preview).

## Adding a platform

1. Add a `PlatformSpec` to `PLATFORMS` in `src/core/platforms.ts`. `crawler` is the user-agent token used for the robots.txt check.
2. Add a preview component to `src/panel/previews/index.tsx` and register it in `PREVIEWS`. Its styles go in `previews.css` under a `pv-<id>` class. Previews use the platform's own colours and system fonts, not Seenby tokens.
3. Add a row to the table above and a test for any unusual fallback.
