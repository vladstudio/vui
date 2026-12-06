"use client";

import type { CSSProperties } from "react";
import type { BadgeProps } from "../types";
import { jo } from "../utils/jo";
import { isOnScale, scaleToCss, warnOffScale } from "../utils/scale";
import { Morph } from "./Morph";

export const Badge = ({
  kind = "muted",
  isPill,
  isBordered,
  size = "sm",
  icon,
  ariaLabel,
  truncate = false,
  max_w,
  morph = false,
  className = "",
  style,
  children,
  ...props
}: BadgeProps) => {
  warnOffScale("max_w", max_w);
  const hasMaxW = isOnScale(max_w);
  const isCircle = children == null;
  const variant = isCircle
    ? isBordered
      ? "circleBordered"
      : "circle"
    : isBordered
      ? "pillBordered"
      : isPill
        ? "pill"
        : "dot";
  const isPillLike = variant === "pill" || variant === "pillBordered";
  const classes = [
    "vui",
    "badge",
    `badge-${variant}`,
    `badge-${kind}`,
    `size-${size}`,
    isPillLike && "is-pill",
    !!icon && "has-icon",
    truncate && "is-truncated",
    hasMaxW && "vui-max-w",
    className,
  ];
  const mergedStyle = hasMaxW
    ? ({ "--vui-max-w": scaleToCss(max_w), ...style } as CSSProperties)
    : style;
  const label = morph && !isCircle ? <Morph>{children}</Morph> : children;

  return (
    <span
      className={jo(classes)}
      style={mergedStyle}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      {...props}
    >
      {icon}
      {truncate && !isCircle ? <span className="truncate-end">{label}</span> : label}
    </span>
  );
};
