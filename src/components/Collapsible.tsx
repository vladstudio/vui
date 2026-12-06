"use client";

import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { useState } from "react";
import type { CollapsibleProps } from "../types";
import { jo } from "../utils/jo";
import { Button } from "./Button";
import { IconChevronDown, IconChevronRight } from "./Icon";

export const Collapsible = ({
  state,
  defaultOpen = false,
  disabled = false,
  isInstant,
  trigger,
  size,
  hiddenUntilFound,
  keepMounted,
  className,
  children,
}: CollapsibleProps) => {
  const fallback = useState(defaultOpen);
  const [open, setOpen] = state || fallback;

  return (
    <BaseCollapsible.Root
      open={open}
      onOpenChange={setOpen}
      disabled={disabled}
      className={jo(["vui-collapsible", isInstant && "vui-collapsible-instant", className])}
    >
      <BaseCollapsible.Trigger
        render={
          <Button kind="ghost" size={size} className="vui-collapsible-trigger">
            {open ? <IconChevronDown size="xs" /> : <IconChevronRight size="xs" />}
            {trigger}
          </Button>
        }
      />
      <BaseCollapsible.Panel
        hiddenUntilFound={hiddenUntilFound}
        keepMounted={keepMounted}
        className="vui-collapsible-panel"
      >
        {children}
      </BaseCollapsible.Panel>
    </BaseCollapsible.Root>
  );
};
