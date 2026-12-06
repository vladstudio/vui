"use client";

import type { CSSProperties } from "react";
import type { TimelineProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";
import { Button } from "./Button";

/**
 * The marker sits in a cell as tall as the title's first line, which the timeline sizes itself, so the two share a
 * center whatever the title holds. The head is spans, since an interactive head is a button.
 */
export const Timeline = ({ items, gap = "lg", className, style, ...props }: TimelineProps) => {
  const [baseProps, domProps] = splitBaseProps(props);
  const hasIcons = items.some((item) => item.icon);
  const base = getBaseProps({ pad: "none", ...baseProps }, {
    "--vui-timeline-item-gap": gap === "none" ? "0px" : `var(--gap-${gap})`,
    ...style,
  } as CSSProperties);

  return (
    <ol
      className={jo(["vui timeline", hasIcons && "has-icons", base.className, className])}
      {...domProps}
      style={base.style}
    >
      {items.map(({ key, kind = "muted", icon: Icon, title, meta, content, buttonProps }, i) => {
        const head = (
          <>
            <span className="vui-timeline-title">{title}</span>
            {meta && <span className="vui-timeline-meta">{meta}</span>}
          </>
        );
        return (
          <li key={key ?? i} className={jo(["vui-timeline-item", `vui-timeline-${kind}`])}>
            <span className="vui-timeline-marker">
              <span className={jo(["vui-timeline-dot", Icon && "has-icon"])}>
                {Icon && <Icon size={baseProps.size === "md" ? "sm" : "xs"} kind={kind} />}
              </span>
            </span>
            <div className="vui-timeline-body">
              {buttonProps ? (
                <Button kind="ghost" {...buttonProps} className="vui-timeline-head is-interactive">
                  {head}
                </Button>
              ) : (
                <span className="vui-timeline-head">{head}</span>
              )}
              {content && <div className="vui-timeline-content">{content}</div>}
            </div>
          </li>
        );
      })}
    </ol>
  );
};
