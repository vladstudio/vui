"use client";

import type { SpinnerProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";

export const Spinner = ({ children, className, style, ...props }: SpinnerProps) => {
  const [baseProps, rest] = splitBaseProps(props);
  const base = getBaseProps({ size: "sm", pad: "none", ...baseProps }, style);
  return (
    <span className={jo(["vui spinner", base.className, className])} style={base.style} {...rest}>
      <output className="spinner-circle" aria-label="Loading">
        {children}
      </output>
    </span>
  );
};
