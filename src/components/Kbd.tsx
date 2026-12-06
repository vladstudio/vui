"use client";

import type { KbdProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";

export const Kbd = ({ children, className, style, ...props }: KbdProps) => {
  const [baseProps, rest] = splitBaseProps(props);
  const base = getBaseProps({ pad: "none", ...baseProps }, style);
  return (
    <span className={jo(["vui kbd", base.className, className])} style={base.style} {...rest}>
      {children}
    </span>
  );
};
