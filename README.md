# VUI

A standalone React 19 + [Base UI](https://base-ui.com) component library with plain CSS (no Tailwind, no CSS-in-JS). Ships an accessible, themeable set of components, icons, hooks, and design tokens, plus a demo app showcasing every component.

- React 19, `@base-ui/react`, plain CSS with light/dark tokens
- Components importable directly from TypeScript source (no build step for consumers)
- Self-hosted Lato and Iosevka fonts
- Demo site built with Vite

## Quick start

```bash
bun install
bun run dev        # demo at http://localhost:5180
bun run build      # production build of the demo into dist/
```

## Using VUI in an app

VUI is TypeScript-source library consumed by Bun or a bundler that transpiles `.ts`/`.tsx` from the package (for example Vite or Bun's bundler). It is not published to npm; install it from git or link it locally:

```jsonc
// package.json
{
  "dependencies": {
    "vui": "github:vladstudio/vui#<commit>"
  }
}
```

Then import components and styles:

```tsx
import "vui/styles.css"; // full-page styles: reset, tokens, fonts, page, components
import { Button, Dialog, Text, VGroup } from "vui";
```

Alternative style entry points:

| Import | Purpose |
| --- | --- |
| `vui/styles.css` | Everything: reset, tokens, fonts, page-level styles, and components. For apps whose whole page is VUI. |
| `vui/components.css` | Component styles and tokens only, scoped so the host page is untouched. |
| `vui/vars.css` | Design tokens only (`--c-*`, `--size-*`, `--space-*`, etc.). |
| `vui/bg.css` | Optional `.bg-watercolor` page background. |

Peer dependencies: `react` and `react-dom` (`^19.0.0`).

### Assets

- **Fonts** (`src/fonts/`): Lato and Iosevka are bundled via CSS `url()` references, so a bundler that handles CSS assets will pick them up automatically. Licenses are in `src/fonts/OFL-Lato.txt` and `src/fonts/OFL-Iosevka.md` (both SIL OFL 1.1).
- **Watercolor background** (optional): `.bg-watercolor` references `../assets/bg.webp` and `../assets/bg-dark.webp` relatively, so bundlers that process CSS assets (Vite/Bun) include them automatically.

### Responsive props

Style props such as `size`, `pad`, `gap`, and `show` accept responsive objects keyed by `sm` and `md`, using a single `768px` breakpoint (`base.css`). `useMobile()` is available for JS-level differences.

### Icon catalog

All icons live in `src/icons/icons.ts` and are described by meaning in `src/icons/catalog.txt`. Search the catalog before importing an icon.

## Scripts

| Script | Description |
| --- | --- |
| `bun run dev` | Demo app at `http://localhost:5180` |
| `bun run build` | Build the demo into `dist/` |
| `bun run typecheck` | TypeScript type check (`tsc --noEmit`) |
| `bun run lint` | Lint `src/` and `demo/` with oxlint |
| `bun run fmt` | Format `src/` and `demo/` with oxfmt |
| `bun run fmt:check` | Check formatting |
| `bun run check` | Run typecheck, lint, format check, and build |

There is no automated unit test suite yet; CI runs `bun run check` on pushes and pull requests.

## Project layout

- `src/components/` — React components (named exports only)
- `src/hooks/` — shared hooks (`useMobile`, `useTheme`, `useMediaQuery`, `useElementSize`, `useRowWindow`)
- `src/icons/` — generated-style icon definitions, `createIcon`, and `catalog.txt`
- `src/styles/` — plain CSS: per-component styles, tokens (`vars.css`), fonts, reset, page styles
- `src/types/` — public prop and component types
- `src/utils/` — small helpers (`jo`, overlay handling, fuzzy matching, code theme, …)
- `demo/` — Vite showcase app
- `AGENTS.md` — authoring conventions and UI design guidelines (also rendered in the demo)

Consumers import `src/` directly: `package.json` `exports` points at `./src/index.ts`, `./src/styles/*.css`, and subpath exports for icons, types, hooks, utils, and individual components.

## License

Code is licensed under the [MIT License](LICENSE). Bundled fonts are licensed under the SIL Open Font License 1.1; see `src/fonts/OFL-Lato.txt` and `src/fonts/OFL-Iosevka.md`.
