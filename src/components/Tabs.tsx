"use client";

import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useLayoutEffect, useRef } from "react";
import type { TabsProps } from "../types";
import { splitBaseProps } from "./Base";
import { Button } from "./Button";
import { Group } from "./Group";

// The trailing brace's delay and duration (`--vui-brace-trail` in Tabs.css), with room to settle.
const BRACE_TRAVEL_MS = 400;

export const Tabs = ({
  items,
  state,
  ariaLabel,
  isFill = false,
  className,
  ...props
}: TabsProps) => {
  const [baseProps] = splitBaseProps(props);
  const { size } = baseProps;
  // Marks the indicator while the braces travel to a newly active tab, so only a switch animates them.
  const indicator = useRef<HTMLSpanElement>(null);
  const value = state[0];
  const shownValue = useRef(value);
  useLayoutEffect(() => {
    const element = indicator.current;
    if (shownValue.current === value || !element) return;
    shownValue.current = value;
    element.dataset.switching = "";
    const timer = setTimeout(() => delete element.dataset.switching, BRACE_TRAVEL_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return (
    <BaseTabs.Root
      value={value}
      onValueChange={state[1]}
      render={<Group min_w={0} {...baseProps} className={className} />}
    >
      <BaseTabs.List
        aria-label={ariaLabel}
        className="vui-tabs-list"
        data-fill={isFill ? "" : undefined}
        render={<Group isMax={isFill} min_w={0} />}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            nativeButton
            render={
              <Button kind="ghost" size={size} ariaLabel={item.ariaLabel} className="vui-tabs-tab">
                {item.label}
              </Button>
            }
          />
        ))}
        <BaseTabs.Indicator ref={indicator} className="vui-tabs-indicator">
          {(["start", "end"] as const).map((side) => (
            <span key={side} className="vui-tabs-brace" data-side={side}>
              <span />
              <span />
            </span>
          ))}
        </BaseTabs.Indicator>
      </BaseTabs.List>
    </BaseTabs.Root>
  );
};
