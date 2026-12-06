"use client";

import type { ElementType } from "react";
import type { GroupProps } from "../types";
import { jo } from "../utils/jo";
import { resolveResponsive } from "../utils/responsive";
import { getBaseProps, splitBaseProps } from "./Base";

export const Group = ({
  children,
  isVertical,
  isReversed = false,
  overlap,
  isHoverBoundary = false,
  showOnBoundaryHover = null,
  hideOnBoundaryHover = false,
  wrap = false,
  flex,
  transition,
  ripple = false,
  isSticky = false,
  as = "div",
  className,
  style,
  ...props
}: GroupProps) => {
  const [{ isCentered, ...baseProps }, rest] = splitBaseProps(props);
  const mergedStyle = transition !== undefined ? { transition, ...style } : style;
  const base = getBaseProps({ pad: "none", ...baseProps }, mergedStyle);

  // Widened: the props are typed for a div, which every `GroupElement` accepts.
  const Tag = as as ElementType;
  const vertical = resolveResponsive(isVertical, () => false);

  return (
    <Tag
      className={jo([
        "vui vui-group",
        vertical.large && "vui-flex-col",
        vertical.large !== vertical.small &&
          (vertical.small ? "vui-flex-col-sm" : "vui-flex-row-sm"),
        isReversed && (vertical.large ? "vui-flex-col-reverse" : "vui-flex-row-reverse"),
        isReversed &&
          vertical.large !== vertical.small &&
          (vertical.small ? "vui-flex-col-reverse-sm" : "vui-flex-row-reverse-sm"),
        overlap && `vui-overlap-${overlap}`,
        isCentered && "vui-mx-auto",
        wrap && "vui-flex-wrap",
        flex === "auto" && "vui-flex-auto",
        flex === "initial" && "vui-flex-initial",
        flex === "none" && "vui-flex-none",
        rest.onClick && "is-clickable",
        isHoverBoundary && "is-hover-boundary",
        !!showOnBoundaryHover && "show-on-boundary-hover",
        hideOnBoundaryHover && "hide-on-boundary-hover",
        ripple && "is-rippling",
        isSticky && "is-sticky",
        base.className,
        className,
      ])}
      style={base.style}
      {...rest}
    >
      {children}
    </Tag>
  );
};
