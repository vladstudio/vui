import type { CSSProperties } from "react";
import type { BaseStyleProps, SpacingPreset, SpacingValue } from "../types";
import { jo } from "../utils/jo";
import { nextPreset } from "../utils/nextPreset";
import { resolveResponsive } from "../utils/responsive";
import { isOnScale, scaleToCss, warnOffScale } from "../utils/scale";

const BASE_STYLE_KEYS = {
  size: true,
  pad: true,
  w: true,
  h: true,
  min_w: true,
  min_h: true,
  max_w: true,
  max_h: true,
  gap: true,
  show: true,
  align: true,
  justify: true,
  isCentered: true,
  isMax: true,
  isAbsoluteMax: true,
  isRelative: true,
  isAbsolute: true,
  isPill: true,
  defaultSize: true,
  z: true,
  noShrink: true,
} as const satisfies Record<keyof BaseStyleProps, true>;

/** Splits `BaseStyleProps` (dropping `undefined` entries so defaults survive spreads) from remaining props. */
export function splitBaseProps<T extends BaseStyleProps>(
  props: T,
): [BaseStyleProps, Omit<T, keyof BaseStyleProps>] {
  const base: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (key in BASE_STYLE_KEYS) {
      if (value !== undefined) base[key] = value;
    } else {
      rest[key] = value;
    }
  }
  return [base as BaseStyleProps, rest as Omit<T, keyof BaseStyleProps>];
}

const padVar = (preset: SpacingPreset): string =>
  preset === "none" ? "0" : `var(--pad-${preset})`;
const gapVar = (preset: SpacingPreset): string =>
  preset === "none" ? "0px" : `var(--gap-${preset})`;
const toPair = (value: SpacingValue): [SpacingPreset, SpacingPreset] =>
  Array.isArray(value) ? value : [value, value];
const isNonePair = (pair: [SpacingPreset, SpacingPreset]): boolean =>
  pair[0] === "none" && pair[1] === "none";

/** Equality for resolved values, deep enough for `pad`/`gap` axis tuples. */
const valuesEqual = <T,>(a: T, b: T): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, i) => item === b[i]);
  }
  return a === b;
};

/** Resolves responsive base props to `{ className, style }`. Non-zero layout
 *  values (`w`, `h`, `pad`, `gap`) are written as CSS custom properties
 *  consumed by fixed classes in `base.css`; `"none"` spacing uses static
 *  `.vui-pad-none`/`.vui-gap-none` classes so default groups emit no inline
 *  `style` and never inherit ancestor spacing vars. Small-width overrides
 *  append `-sm` classes activated under `@media (max-width: 768px)`. */
export const getBaseProps = (
  props: BaseStyleProps,
  callerStyle?: CSSProperties,
): { className: string; style?: CSSProperties } => {
  const size = resolveResponsive(props?.size, () => props?.defaultSize ?? "sm");
  const pad = resolveResponsive(props?.pad, (width) => (width === "md" ? size.large : size.small));
  const gap = resolveResponsive(props?.gap, () => "none" as SpacingPreset);
  const w = resolveResponsive(props?.w, () => null);
  const min_w = resolveResponsive(props?.min_w, () => null);
  const max_w = resolveResponsive(props?.max_w, () => null);
  const show = resolveResponsive(props?.show, () => true);

  for (const [prop, values] of [
    ["w", [w.large, w.small]],
    ["min_w", [min_w.large, min_w.small]],
    ["max_w", [max_w.large, max_w.small]],
    ["h", [props.h]],
    ["min_h", [props.min_h]],
    ["max_h", [props.max_h]],
  ] as const) {
    for (const value of values) warnOffScale(prop, value);
  }

  const vars: Record<string, string> = {};
  let hasVars = false;
  const setVar = (name: string, value: string) => {
    vars[name] = value;
    hasVars = true;
  };

  const padLarge = toPair(pad.large);
  const padLargeNone = isNonePair(padLarge);
  if (!padLargeNone) {
    setVar("--vui-pad-v", padVar(padLarge[0]));
    setVar("--vui-pad-h", padVar(padLarge[1]));
    setVar("--vui-pad-v-next", padVar(nextPreset(padLarge[0])));
  }

  const gapLarge = toPair(gap.large);
  const gapLargeNone = isNonePair(gapLarge);
  if (!gapLargeNone) {
    setVar("--vui-gap-r", gapVar(gapLarge[0]));
    setVar("--vui-gap-c", gapVar(gapLarge[1]));
  }

  const sizeClasses: string[] = [];
  for (const [val, cls, varName] of [
    [w.large, "vui-w", "--vui-w"],
    [min_w.large, "vui-min-w", "--vui-min-w"],
    [max_w.large, "vui-max-w", "--vui-max-w"],
    [props.h, "vui-h", "--vui-h"],
    [props.min_h, "vui-min-h", "--vui-min-h"],
    [props.max_h, "vui-max-h", "--vui-max-h"],
  ] as const) {
    if (isOnScale(val)) {
      sizeClasses.push(cls);
      setVar(varName, scaleToCss(val));
    }
  }

  const classes: (string | false | undefined)[] = [
    `size-${size.large}`,
    gapLargeNone ? "vui-gap-none" : "vui-gap",
    padLargeNone ? "vui-pad-none" : "vui-pad",
    ...sizeClasses,
    // Base `vui-hidden` applies at all widths; `vui-hidden-md`/`vui-hidden-sm` hide one width only.
    show.large === false && show.small === false && "vui-hidden",
    props.isCentered && "is-centered",
    props.isRelative && "is-relative",
    props.isAbsolute && "is-absolute",
    props.isMax && "vui-flex-1",
    props.isAbsoluteMax && "is-absolute-max",
    props.isPill && "is-pill",
    props.noShrink && "no-shrink",
    props.z && `vui-z-${props.z}`,
    props?.justify && `vui-justify-${props.justify}`,
    props?.align && `vui-align-${props.align}`,
  ];

  if (size.large !== size.small) classes.push(`size-${size.small}-sm`);
  if (!valuesEqual(gap.large, gap.small)) {
    const gapSmall = toPair(gap.small);
    if (isNonePair(gapSmall)) {
      classes.push("vui-gap-none-sm");
    } else {
      setVar("--vui-gap-r-sm", gapVar(gapSmall[0]));
      setVar("--vui-gap-c-sm", gapVar(gapSmall[1]));
      classes.push("vui-gap-sm");
    }
  }
  if (!valuesEqual(pad.large, pad.small)) {
    const padSmall = toPair(pad.small);
    if (isNonePair(padSmall)) {
      classes.push("vui-pad-none-sm");
    } else {
      setVar("--vui-pad-v-sm", padVar(padSmall[0]));
      setVar("--vui-pad-h-sm", padVar(padSmall[1]));
      setVar("--vui-pad-v-next-sm", padVar(nextPreset(padSmall[0])));
      classes.push("vui-pad-sm");
    }
  }
  if (!valuesEqual(w.large, w.small)) {
    if (isOnScale(w.small)) {
      setVar("--vui-w-sm", scaleToCss(w.small));
      classes.push("vui-w-sm");
    } else if (w.small == null) {
      classes.push("vui-w-auto-sm");
    }
  }
  for (const [resolved, reset, cls, varName] of [
    [min_w, "auto", "vui-min-w-sm", "--vui-min-w-sm"],
    [max_w, "none", "vui-max-w-sm", "--vui-max-w-sm"],
  ] as const) {
    if (!valuesEqual(resolved.large, resolved.small)) {
      if (isOnScale(resolved.small)) {
        setVar(varName, scaleToCss(resolved.small));
        classes.push(cls);
      } else if (resolved.small == null) {
        setVar(varName, reset);
        classes.push(cls);
      }
    }
  }
  if (show.large !== show.small)
    classes.push(show.large === false ? "vui-hidden-md" : "vui-hidden-sm");

  const style = hasVars
    ? callerStyle
      ? { ...(vars as CSSProperties), ...callerStyle }
      : (vars as CSSProperties)
    : callerStyle;
  return { className: jo(classes), style };
};
