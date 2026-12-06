"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { useRef, useState } from "react";
import type { TruncateProps } from "../types";
import { jo } from "../utils/jo";
import { splitMiddle } from "../utils/truncate";

export const Truncate = ({
  children,
  at = "end",
  className = "",
  tooltip,
  ...props
}: TruncateProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const middleParts =
    at === "middle" && (typeof children === "string" || typeof children === "number")
      ? splitMiddle(String(children))
      : null;

  const text = middleParts ? (
    <span ref={ref} className={jo(["vui", "truncate-middle", className])} {...props}>
      <span className="truncate-end">{middleParts[0]}</span>
      <span className="truncate-start">
        <bdi dir="ltr">{middleParts[1]}</bdi>
      </span>
    </span>
  ) : (
    <span
      ref={ref}
      className={jo(["vui", at === "start" ? "truncate-start" : "truncate-end", className])}
      {...props}
    >
      {/* `truncate-start` cuts the start by laying the line out right to left, which would move leading and trailing
      punctuation, such as a path's `/`, to the other end; the isolate keeps the text in order. */}
      {at === "start" ? <bdi dir="ltr">{children}</bdi> : children}
    </span>
  );
  if (!tooltip) return <span className="vui-grid">{text}</span>;

  // Opens only while the text is cut off, measured when the pointer arrives.
  const isCutOff = () => {
    const el = ref.current;
    if (!el) return false;
    return middleParts
      ? [...el.children].some((child) => child.scrollWidth > child.clientWidth)
      : el.scrollWidth > el.clientWidth;
  };
  return (
    <BaseTooltip.Root open={isOpen} onOpenChange={(open) => setIsOpen(open && isCutOff())}>
      <BaseTooltip.Trigger
        delay={0}
        closeDelay={200}
        render={(triggerProps) => (
          <span {...triggerProps} className="vui-grid">
            {text}
          </span>
        )}
      />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side="top" sideOffset={4} className="vui-tooltip-positioner">
          <BaseTooltip.Popup className="vui vui-tooltip-popup animation-slide-up-down">
            {tooltip === true ? children : tooltip}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  );
};
