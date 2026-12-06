"use client";

import type { ReactNode } from "react";
import type { CardProps, SizePreset } from "../types";
import { jo } from "../utils/jo";
import { Card } from "./Card";

// Internal: shared label+Card wrapper for Checkbox, RadioGroup, and Switch rows.
// Not exported from the package index; consumers should use those components directly.
//
// When isStatic=false (default) the whole Card is wrapped in a <label htmlFor> so the entire row
// toggles the control. When isStatic=true the Card is static (no row-wide click/hover); the control
// components themselves wrap only the control in a <label> and associate the label text via
// aria-labelledby — so large rows can contain other interactive content without toggling.

interface SelectableRowProps {
  htmlFor?: string;
  disabled?: boolean;
  size?: SizePreset;
  highlightSelected?: boolean;
  isSelected?: boolean;
  /** When true the Card is static (not a row-wide click target); only the control toggles. Default false. */
  isStatic?: boolean;
  cardProps?: CardProps;
  /** Layout props from the owning component, applied to the row Card before
   *  `cardProps` (cardProps wins); unset keys don't shift the Card defaults. */
  baseProps?: Omit<CardProps, "kind" | "isSelected" | "size" | "className">;
  className?: string;
  children: ReactNode;
}

export const SelectableRow = ({
  htmlFor,
  disabled,
  size,
  highlightSelected,
  isSelected,
  isStatic = false,
  cardProps,
  baseProps,
  className,
  children,
}: SelectableRowProps) => {
  const { className: cardClassName, ...restCardProps } = cardProps ?? {};
  // Explicitly-undefined keys must not override the Card defaults below.
  const outerProps = Object.fromEntries(
    Object.entries(baseProps ?? {}).filter(([, value]) => value !== undefined),
  ) as Partial<CardProps>;
  const card = (
    <Card
      kind="ghost"
      align="center"
      gap="md"
      pad="xs"
      {...outerProps}
      size={size}
      {...restCardProps}
      isSelected={highlightSelected && isSelected}
      className={jo([
        "vui selectable-row",
        isStatic && "selectable-row-static",
        disabled && "selectable-row-disabled",
        className,
        cardClassName,
      ])}
    >
      {children}
    </Card>
  );
  return isStatic ? card : <label htmlFor={htmlFor}>{card}</label>;
};
