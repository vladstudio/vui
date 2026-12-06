# VUI Authoring & Design Guide

Standalone React 19 + `@base-ui/react` UI library using plain CSS (no Tailwind, no CSS-in-JS), built for both SSR (Hono + `react-dom/server`) and CSR (Vite).

## Commands

```bash
bun run dev        # demo app at http://localhost:5180
bun run build      # Vite build of demo
bun run typecheck  # tsc --noEmit
bun run lint       # oxlint src/ demo/
bun run fmt        # oxfmt src/ demo/
bun run fmt:check  # oxfmt --check src/ demo/
```

Consumers import `src/` directly (`package.json` `exports` points to `./src/index.ts` and `./src/styles/*.css`); there is no library build step.

## Layout

- `src/components/` — React components (named exports only)
- `src/hooks/` — shared hooks (`useMobile`, `useTheme`, `useMediaQuery`, `useElementSize`, `useRowWindow`)
- `src/icons/` — `icons.ts` (one `createIcon` line per icon on an 18-unit grid using `$1`/`$2`/`$w` paint; keep one line per icon), `drawn.tsx`, `createIcon.tsx`, `catalog.txt` (matching search keywords; search via `rg -i '<term>' src/icons/catalog.txt`, never guess names)
- `src/types/index.ts` — all exported types (must never import from `src/components/`; keep unexported internal types local)
- `src/styles/` — per-component CSS, `vars.css` (`:root` light + `.dark` tokens), `fonts.css` (self-hosted Lato + Iosevka in `src/fonts/`), `reset.css`, `components.css`, `page.css`, `index.css`
- `src/utils/jo.ts` — class name joiner
- `demo/` — Vite showcase (`demo/App.tsx`, `demo/pages/*.tsx`); update when adding or changing components

## Authoring Rules

### Imports
Relative paths only (no `@/` alias). Order: types → external (`@base-ui/react/*`) → local components (`./Base`) → utils (`../utils/jo`).

### Components & Base Props
Extend `BaseProps` and split style props via `splitBaseProps()` + `getBaseProps()` (`src/components/Base.tsx`). Never hand-destructure base style keys; exclude unsupported prop families from the public type instead of silently dropping them.

```tsx
export const Component = ({ kind = "default", className, style, children, ...props }: ComponentProps) => {
  const [baseProps, domProps] = splitBaseProps(props);
  const base = getBaseProps(baseProps, style);
  return (
    <element className={jo(["vui", "component", `component-${kind}`, base.className, className])} style={base.style} {...domProps}>
      {children}
    </element>
  );
};
```

- Always `"vui"` first, `className` last.
- Use presets only: `SizePreset` (`xs`–`2xl`) for `size`, `SpacingPreset` (`none` + sizes) for `pad`/`gap`, `WidthValue` for `w`/`h`.
- Responsive styles use `{ sm, md }` at the single `768px` breakpoint (`base.css`). Reserve `useMobile()` for JS/tree differences.

### State
Support both controlled (`state?: [T, (v: T) => void]`) and uncontrolled usage (delegate to Base UI or fall back to local `useState`):

```tsx
{...(state ? { open: state[0], onOpenChange: state[1] } : { defaultOpen })}
const fallback = useState(defaultValue);
const [value, setValue] = state || fallback;
```

- Route overlay `onOpenChange` through `overlayOpenChange` (`src/utils/overlay.ts`) to respect `dismissible={false}`.
- `FieldShell`-backed inputs default to `isMax` (`flex: 1`) so they fill horizontal `Group`s; pass `isMax={false}` inside fixed-height `VGroup`s.

### CSS & SSR
- Prefix library custom properties with `--vui-` and semantic tokens with `--c-`, `--size-`, `--pad-`, `--gap-`, `--w-`, `--h-`.
- Scope resets and element selectors with `:where(.vui, .vui *)` inside `@layer vui-reset`, and keep page-level rules in `page.css` so host pages stay untouched.
- Keep `@import "./base.css";` last in `src/styles/components.css` so `-sm` overrides win by source order.
- Start interactive components and hooks with `"use client";`, except `Base.tsx` and `Icon.tsx` (keep `Icon.tsx` server-safe using only SSR-safe APIs like `useId`).

## UI Design Rules (Consumers & Demo)

- Use VUI components for every element and wrapper; avoid raw HTML, custom CSS, or inline styles except what VUI cannot express (e.g. drawings or animations).
- Omit props that match their default value; change `size`, `pad`, `gap`, or `kind` only for hierarchy.
- **Containment:** Never nest a `Card` inside a `Card` of the same kind (group cards in a `muted` outer `Card`), never nest a bordered element directly inside another bordered element, and never nest `ScrollArea`s on the same axis.
- **Spacing & Scroll:** `Card` and `Popover` `pad` should be 1–2 steps larger than inner control `size` (`pad="none"` only for edge-to-edge `Table`). Flex ancestors of `ScrollArea` need `isMax min_h={0}`; pad inside `ScrollArea` so child shadows aren't clipped.
- **Hierarchy:** Button (`primary` > `default` > `bordered` > `ghost`), Card (`elevated` > `default` > `muted` > `secondary` > `bordered` > `ghost`), Text (`isBold` > default > `muted`). Keep at most one `primary` action per screen or `Dialog`; use `primary-danger` only for the confirm button of a destructive `Dialog`.
- **Semantics:** Status kinds (`info`, `success`, `warning`, `danger`) indicate state, never decoration. Use `accent` on text for a single key value, not blocks. Use `Note` for inline warnings/errors.
- **Alignment & Truncation:** Give horizontal `Group`s of mixed-height items `align="center"`. Flex parents of `Truncate` need `min_w={0}`; non-truncating siblings need `noShrink`.
- **Feedback:** Show pending state immediately (`Button` `isPending`, `Spinner` elsewhere), then surface results in place or via `toast`.
