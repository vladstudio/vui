"use client";

import type { ReactNode } from "react";
import type { BaseProps } from "../types";
import { Text } from "./Text";
import { VGroup } from "./VGroup";

// Internal: the label above and hint under a group of controls, which point at them through
// aria-labelledby and aria-describedby. Not exported from the package index.
export const LabeledGroup = ({
  id,
  label,
  hint,
  size,
  baseProps,
  children,
}: {
  /** The label's id is `${id}-label`, the hint's `${id}-hint`. */
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  /** The label's size, the controls' own. */
  size: BaseProps["size"];
  baseProps: BaseProps;
  children: ReactNode;
}) => (
  <VGroup gap="xs" {...baseProps}>
    {label && (
      <Text id={`${id}-label`} size={size}>
        {label}
      </Text>
    )}
    {children}
    {hint && (
      <Text id={`${id}-hint`} size="xs" kind="muted">
        {hint}
      </Text>
    )}
  </VGroup>
);
