---
name: vui
description: Build and review React UI with VUI (`vui`), the only UI layer in apps and demo pages that import it — no vanilla HTML, CSS, or inline styles. Load when writing or reviewing UI in any app or demo page that uses VUI, including choosing components or props, designing a new feature, page, or section from user journeys, or reviewing a screen's hierarchy, alignment, and copy.
---

# VUI

VUI (`vui`) is the standalone React 19 + `@base-ui/react` component library. Where an app or demo page imports it, it is the only UI layer. Check [src/index.ts](../../../src/index.ts) and [src/types/index.ts](../../../src/types/index.ts) for the component catalog, props, and types before using an unfamiliar component; do not guess props from memory.

## Hard rules

- VUI components for every element and wrapper. No raw HTML, custom CSS, or inline styles. The one exception is what VUI can't express, such as a drawing or an animation.
- Import components and types from the package root (`import { Button, type ButtonProps } from "vui"` or `../src` in `demo/`).
- Find icons by meaning in the [icon catalog](../../../src/icons/catalog.txt), e.g. `rg -i 'delete' src/icons/catalog.txt`; never guess an icon name. Each line lists an icon and its numbered variants, then keywords.
- Never pass a prop's default value. Change `size`, `pad`, `gap`, or `kind` from its default only for a user request or the screen's hierarchy.
- Responsive style and visibility go through `{ sm, md }` values on responsive props (`base.css`, `768px` breakpoint). `useMobile()` is only for a component tree or JS behavior that differs between widths.

## Visual rules

Each rule is one check. Whitespace groups and separates first: `pad` between content and its own background or border, `gap` between siblings.

**Elements**

- A border, container, separator, or icon is there only for a grouping or step you can name.
- No word repeats what a heading or neighbour already says.
- No `Card` inside a `Card` of the same kind; group cards inside a `muted` outer `Card`.
- No bordered element directly inside another bordered element.
- Elements with borders or backgrounds never touch; separate them with a gap.
- No scroll area inside another on the same axis.
- `ScrollArea` (and any clipped container without built-in shadow reach) needs a padded `Group`/`VGroup` inside so child shadows aren't clipped.
- `Card` (`pad`) and `Popover` (`cardProps.pad`) take 1–2 steps more `pad` than their control `size` (`pad="none"` only for edge-to-edge `Table`).
- Inline errors and warnings use `Note`; persistent banners use `Card kind="info" pad="md"`.
- No eyebrows (a small label above a title).
- Hover and click don't shift layout. Reserve the space of toggled content; `showOnBoundaryHover` keeps it.

**Sizing & hierarchy**

- Control `size`: main areas and `Dialog`s use the default (`sm`), never `lg` (`xs` only in secondary sections of complex UIs). Secondary areas (sidebars, filter bars, toolbars) prefer `xs`.
- Toolbar actions use `Button kind="ghost"`; stateful toggles and pickers use `kind="bordered"`.
- Info tooltip trigger: `ghost` `xs` `Button` with `pad="none"` and `muted` `xs` `IconCircleInfo`.
- Hierarchy comes from contrast. Button: `primary` > `default` > `bordered` > `ghost`. Card: `elevated` > `default` > `muted` > `secondary` > `bordered` > `ghost`. Text: heading or `isBold` > `default` > `muted`.
- Text `accent` marks a single key value, never a block of text.
- Status kinds (`info`, `success`, `warning`, `danger`) on any component mean a state, never decoration.
- One `primary` action per screen, or none. An open `Dialog` is its own screen.
- A destructive action is never `primary`. Only the confirm button of a destructive `Dialog` uses `primary-danger`.
- Only actions the user can't easily reverse confirm in a `Dialog`.
- Text: leave default size unset; hints and secondary text are `muted` `xs`; headings only when necessary (`H3 size="md"` / `H4` for page/section, `Text isBold` for inline/card). Other sizes only for infographics.

**Alignment & layout**

- Related elements align exactly on every level; tune `pad` and `gap` until nothing is ALMOST aligned.
- Neighbour elements' borders or backgrounds must never touch.
- A horizontal `Group` of elements with different heights gets `align="center"`; `Group` stretches its children by default.
- Siblings and repeated items share `size`, `pad`, `gap`, and `kind`.
- Separate content-rich sibling groups with lines. Avoid using multiple sibling non-ghost cards (too noisy).
- Multi-group `Menu`, `ContextMenu`, and `Popover`: for a `Card` / `VCard` separated by `<Line />`, keep `pad="none"` and `gap="none"` on the outer card and `pad` on each inner `VGroup` so the line spans end-to-end without touching items.
- A ghost element's pad is invisible, so non-ghost siblings get matching extra pad.
- `Dialog` footers right-align Cancel and Save/Done; narrow forms and side panels make Save/Done full width (`isMax` or `w="full"`).
- `Popover` aligns `start` on left triggers, `end` on right; row and header `Menu`s align `end` with a `ghost` trigger.
- Flex parents of `Truncate` need `min_w={0}`; non-truncating siblings (avatars, badges, actions) need `noShrink`.
- Flex ancestors of `ScrollArea` need `isMax min_h={0}` so it scrolls instead of expanding.
- Responsive: stack columns with `isVertical={{ sm: true }}`, hide secondary labels on mobile with `show={{ sm: false }}` (keep `ariaLabel`), step outer `pad` up on desktop (`{ sm: "md", md: "lg" }`).

**Feedback**

- Every user action shows pending state at once (`Button` `isPending`, `Spinner` elsewhere), then its result in place or in a toast.

## Designing a screen

For a new feature or a new or restructured page or section. Skip for edits within an existing screen. A layout is better when its journeys take fewer steps; taste doesn't decide.

1. **Write the journeys.** For each: user, trigger, goal, steps, frequency, record count. Take them from the request, the data, and existing routes. Ask when unknown. If you can't ask, state each assumption. Mark the hot path, the most frequent journey.
2. **Map steps to screen states.** For each step: what the user must see at once, what they decide, what they do next. What one step needs goes on one screen. Screens come from journey steps, never from tables, entities, or endpoints: a list, form, and detail page per entity is not a design.
3. **Pick structure from the steps.** Common steps have a default:

   | Step | Structure |
   |---|---|
   | Scan, sort, filter, act on many records | `Table`, controls directly above |
   | Confirm, or short focused input | `Dialog` |
   | Follow events in order | `Timeline` |
   | Compare by stage | `Group` columns in horizontal `ScrollArea` |
   | Edit related fields | `VGroup` form, actions at its end |
   | Read one object | header, content, properties beside it |

   Show the same data twice only for two different journeys.
4. **Prototype what the table doesn't cover.** For a non-trivial interaction or data rendering, sketch 3–5 very different designs as VUI component trees with their key props, a few lines each, not running code. Compare their hot-path cost (step 6) and whether they reuse patterns the product already has. Recommend one.
5. **Confirm before building.** Present the journeys, screen states, and any prototypes with your recommendation, and get them confirmed before writing UI code. Where the runtime allows, do this design in a plan or a separate session and build from the confirmed result. If you can't ask, state each assumption and continue.
6. **Walk the hot path** in a browser with realistic data, at full width and at 360px. Count clicks, navigations, overlays, scrolls, and values the user must carry between screens. Fix the costliest step and walk again. Stop when no change lowers the hot path's cost without raising another journey's. Without a running page, count on paper and label the counts as estimates. The page is done when the hot path can be completed from what the screens show, with no explanation.
7. **Check states on the hot path:** loading, empty, no results, error, long text, many records, selection. Each keeps the step's layout.
8. **Run the full review pass.**

Cost rules:

- The hot path pays least. Rare journeys may pay a menu, drawer, or extra click.
- Put the next action where the user already looks: row end, beside the selection, under the form.
- Keep filters, sort, page, and selection visible, and keep them when detail opens and closes.
- Never hide what a step needs behind hover, color alone, a tab, or a collapsed section.

Report each journey with the hot path marked and its cost, before and after; omit "before" for a new page and mark paper counts as estimates. For prototyped steps, name the alternatives and why the chosen one won.

## Review pass

Run the full pass on a new or restructured screen, on the rendered screen where possible. For an edit within a screen, run step 3 on the changed region.

1. **Reduce hierarchy.** Label each text-bearing element by its combination of visual props, such as `lg-accent-bold`. Cut the label set to the fewest that keep the hierarchy, giving related or similar elements the same props.
2. **Read the screen as prose**, top to bottom. Fix repetition, awkward sentences, and sibling labels with mismatched phrase structure.
3. **Check each visual rule.**

## Do not load when

- The task is non-UI: data, types, build, infra, scripts, or library CSS/token maintenance without screen/demo design.
