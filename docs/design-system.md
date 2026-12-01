# Design system

The design system lives in [`src/ui`](../src/ui). It is independent of Seenby's data, so the same components can be reused for the future website. A live reference with every component is at `styleguide.html` (see the README).

## Principles

1. **Black, white and grey only.** The interface has no accent colour. The platform previews are the only coloured things on screen, so the eye goes to what is being inspected.
2. **Status by shape.** Pass, warning, error and note each have a distinct silhouette (`StatusMark`). Meaning never depends on hue, which also makes it colour-blind safe.
3. **One loud element per view.** Each view opens with a single large sentence ("Seen by LinkedIn", "3 problems to fix"). Everything else is quiet.
4. **Plain words.** Sentence case, active voice, no jargon the user did not bring. Errors say what happened and what to do next.
5. **Monospace means markup.** JetBrains Mono is used only for tag names, values and paths, never for decoration.

## Tokens

Defined in [`tokens.css`](../src/ui/tokens.css) as CSS custom properties. Components use the semantic tokens, never raw hex values. Light and dark themes follow the system setting by swapping the semantic tokens.

| Group  | Tokens                                                                           | Notes                                                                      |
| ------ | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Colour | `--sb-bg`, `--sb-fg`, `--sb-fg-muted`, `--sb-fg-faint`, `--sb-line`, `--sb-fill` | `fg-muted` is for secondary text; `fg-faint` only for non-essential marks. |
| Type   | `--sb-font-sans`, `--sb-font-mono`, `--sb-text-xs` to `--sb-text-display`        | 11, 12, 13, 15, 20, 32px. Body is 13px.                                    |
| Space  | `--sb-space-1` to `--sb-space-6`                                                 | 4, 8, 12, 16, 24, 32px.                                                    |
| Shape  | `--sb-radius-sm`, `--sb-radius-md`, `--sb-radius-full`, `--sb-border`            | Pills for controls, 8px for containers, 4px for tags.                      |
| Motion | `--sb-duration`, `--sb-ease`                                                     | Only for feedback to a user action. Reduced motion is respected globally.  |

Fonts are bundled with the extension, so nothing is loaded from a CDN.

## Components

| Component      | Use it for                              | Rules                                                                                          |
| -------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `Button`       | Actions.                                | At most one `solid` button per view. `ghost` in toolbars. Icon-only buttons need `aria-label`. |
| `CopyButton`   | Copying a value.                        | Confirms with a check mark and "Copied".                                                       |
| `Tabs`         | Switching between top-level views.      | Arrow keys move between tabs.                                                                  |
| `Choice`       | Picking one of a few peers (platforms). | Wraps onto several lines; keep labels short.                                                   |
| `StatusMark`   | The state of a finding.                 | `pass`, `warning`, `error`, `info`, `unknown`. Always paired with text.                        |
| `Tag`          | A short attribute of a row.             | `strong` for the value that needs attention.                                                   |
| `Code`         | Tag names, values, paths.               | `block` for multi-line markup.                                                                 |
| `Section`      | A titled group inside a view.           | `hint` explains what the section shows in one line.                                            |
| `Rows` / `Row` | Any list of findings.                   | `lead` for a status mark, `aside` for tags and actions.                                        |
| `Disclosure`   | Detail most people do not need.         |                                                                                                |
| `EmptyState`   | A view with nothing to show.            | State what happened, then offer the next step.                                                 |
| `Specimen`     | The stage for a platform preview.       | The caption says where the preview came from.                                                  |

All components are exported from `src/ui/index.ts`, which also loads the base styles.

## Conventions

- Class names are prefixed `sb-` and follow `block__element--modifier`.
- Component CSS is in `components.css` and uses only tokens.
- Panel layout classes (`panel__*`, `seen-by`, `chain`) live in `src/panel/panel.css`; they are app-specific and not part of the system.
- Platform previews (`pv-*`) deliberately ignore the tokens, because they imitate other products.

## Adding a component

1. Create it in `src/ui/components/` with a typed props interface and a doc comment on anything non-obvious.
2. Style it in `components.css` using tokens only.
3. Export it from `src/ui/index.ts`.
4. Add an example to `src/entrypoints/styleguide/main.tsx` and a row to the table above.
