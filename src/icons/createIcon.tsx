import { createElement, type ReactNode } from "react";

import type { BadgeKind, IconProps, SizePreset } from "../types";

/**
 * One SVG element: tag, React attributes, children. Attribute values `$1` and `$2` are the primary and
 * secondary (`isDuo`) colors and `$w` is the stroke width; everything else is literal. Elements render
 * inside a `<g>` that sets `ICON_ROOT`, so they only spell out what differs.
 */
export type IconNode = readonly [
  tag: string,
  attrs: Readonly<Record<string, string>>,
  children?: readonly IconNode[],
];

export type IconPaint = { primary: string; secondary: string; strokeWidth: number };

const SIZE_MAP: Record<SizePreset, number> = {
  xs: 14,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
  "2xl": 48,
};

// Icons are drawn on an 18-unit grid; `strokeWidth` is in pixels at the rendered size.
const ICON_VIEWBOX = 18;
const DEFAULT_VIEWBOX = `0 0 ${ICON_VIEWBOX} ${ICON_VIEWBOX}`;

const KIND_COLOR_MAP: Record<BadgeKind, string> = {
  info: "var(--c-icon-info)",
  success: "var(--c-icon-success)",
  accent: "var(--c-icon-accent)",
  muted: "var(--c-icon-muted)",
  danger: "var(--c-icon-danger)",
  warning: "var(--c-icon-warning)",
  ai: "var(--c-icon-ai)",
};

const ICON_ROOT = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Renders an icon's svg in the VUI icon box, drawing its content with the props' paint. */
export function renderIcon(
  props: IconProps,
  draw: (paint: IconPaint) => ReactNode,
  viewBox = DEFAULT_VIEWBOX,
) {
  const {
    kind = "accent",
    useCurrentColor,
    isInline,
    size = "sm",
    strokeWidth = 1.1,
    isDuo,
    className,
    style,
  } = props;
  const color = useCurrentColor ? "currentColor" : KIND_COLOR_MAP[kind];
  const px = SIZE_MAP[size];
  return (
    <span
      className={`icon icon-${size}${isInline ? " is-inline" : ""}${className ? ` ${className}` : ""}`}
      style={style}
    >
      {drawSvg(
        { width: px, height: px, viewBox },
        {
          primary: color,
          secondary: isDuo ? `hsla(from ${color} h s l / 0.55)` : color,
          strokeWidth: (strokeWidth * ICON_VIEWBOX) / px,
        },
        draw,
      )}
    </span>
  );
}

function drawSvg(
  box: { width: number | string; height: number | string; viewBox: string },
  paint: IconPaint,
  draw: (paint: IconPaint) => ReactNode,
) {
  return (
    <svg {...box} xmlns="http://www.w3.org/2000/svg">
      <g {...ICON_ROOT} stroke={paint.primary} strokeWidth={paint.strokeWidth}>
        {draw(paint)}
      </g>
    </svg>
  );
}

function drawNodes(nodes: readonly IconNode[], paint: IconPaint): ReactNode[] {
  return nodes.map(([tag, attrs, children], i) => {
    const props: Record<string, string | number> = { key: i };
    for (const [name, value] of Object.entries(attrs))
      props[name] =
        value === "$1"
          ? paint.primary
          : value === "$2"
            ? paint.secondary
            : value === "$w"
              ? paint.strokeWidth
              : value;
    return createElement(tag, props, children && drawNodes(children, paint));
  });
}

/** An icon component drawing `nodes`; pure, so bundlers drop the icons nobody imports. */
export function createIcon(nodes: readonly IconNode[], viewBox = DEFAULT_VIEWBOX) {
  const Icon = (props: IconProps) => renderIcon(props, (paint) => drawNodes(nodes, paint), viewBox);
  return Object.assign(Icon, { isIcon: true as const, nodes, viewBox });
}

/**
 * The bare svg of a `createIcon` icon, 1em square in `currentColor`, for VUI components that size and color it
 * with their own CSS. `strokeWidth` is in viewBox units.
 */
export function IconSvg({
  icon,
  strokeWidth,
}: {
  icon: ReturnType<typeof createIcon>;
  strokeWidth: number;
}) {
  const paint = { primary: "currentColor", secondary: "currentColor", strokeWidth };
  return drawSvg({ width: "1em", height: "1em", viewBox: icon.viewBox }, paint, (p) =>
    drawNodes(icon.nodes, p),
  );
}
