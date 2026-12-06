"use client";

import type { CardProps } from "../types";
import { jo } from "../utils/jo";
import { Group } from "./Group";

export const Card = ({
  kind = "default",
  isSelected,
  isHoverBordered,
  className = "",
  ...props
}: CardProps) => (
  <Group
    className={jo([
      "card",
      `card-${kind}`,
      isSelected && "card-selected",
      isHoverBordered && "card-hover-bordered",
      className,
    ])}
    {...props}
  />
);
