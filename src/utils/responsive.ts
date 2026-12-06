import type { Responsive, SizePreset, SpacingPreset, SpacingValue } from "../types";
import { nextPreset } from "./nextPreset";

/** Discriminates `{ sm, md }` objects from plain values. Axis tuples are
 *  arrays and count as plain values, so they keep their axis meaning. */
function isResponsiveValue<T>(value: Responsive<T> | undefined): value is { sm?: T; md?: T } {
  return value != null && typeof value === "object" && !Array.isArray(value);
}

/** Resolves a responsive value at both widths. Fallbacks receive the width,
 *  so `pad` inherits the `sm`-resolved size on small screens and the `md`
 *  one on large. */
export function resolveResponsive<T>(
  value: Responsive<T> | undefined,
  fallback: (width: "sm" | "md") => T,
): { large: T; small: T } {
  if (isResponsiveValue(value)) {
    // `!== undefined`, not `??`: null is a real value (w={{ sm: null }} =
    // "no width class on small screens").
    return {
      large: value.md !== undefined ? value.md : fallback("md"),
      small: value.sm !== undefined ? value.sm : fallback("sm"),
    };
  }
  return { large: value ?? fallback("md"), small: value ?? fallback("sm") };
}

/** Widens a preset into its vertical/horizontal axis pair; sides sit
 *  `sideSteps` above the top/bottom preset via nextPreset.
 *  Idempotent: axis tuples pass through unchanged. */
const axisify = (p: SpacingValue, sideSteps = 1): [SpacingPreset, SpacingPreset] =>
  Array.isArray(p) ? p : [p, nextPreset(p, sideSteps)];

/** Buttons read as buttons by wider sides: 2 spacing steps above their
 *  top/bottom pad, so a size-`sm` button pads `5px` high and `15px` wide. */
export const BUTTON_SIDE_STEPS = 2;

/** Pad for components whose pad derives from size (Button, Input, MenuButton,
 *  Autocomplete): `pad`'s axis, or the width-resolved `size`'s axis when `pad`
 *  is unset, so responsive `size`/`pad` stays responsive. `isLink` pins `"none"`.
 *  Buttons pass `sideSteps = 2`, so sides sit 2 spacing steps above top/bottom;
 *  text fields keep the default 1. */
export const derivedPadAxis = (
  size: Responsive<SizePreset> | undefined,
  pad?: Responsive<SpacingValue>,
  isLink = false,
  sideSteps = 1,
): Responsive<SpacingValue> => {
  if (isLink) return axisify("none");
  const sizeR = resolveResponsive<SizePreset>(size, () => "sm");
  const { large, small } = resolveResponsive<SpacingValue>(pad, (width) =>
    width === "md" ? sizeR.large : sizeR.small,
  );
  return { sm: axisify(small, sideSteps), md: axisify(large, sideSteps) };
};

/** `size` classes from a per-component default (`Text` has none, pass
 *  `() => undefined`); emits the `-sm` mirror only when widths differ. */
export function responsiveSizeClasses(
  size: Responsive<SizePreset> | undefined,
  fallback: () => SizePreset | undefined,
): string[] {
  const { large, small } = resolveResponsive<SizePreset | undefined>(size, fallback);
  const classes: string[] = [];
  if (large) classes.push(`size-${large}`);
  if (small && small !== large) classes.push(`size-${small}-sm`);
  return classes;
}
