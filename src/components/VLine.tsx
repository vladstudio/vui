"use client";

import type { LineProps } from "../types";

export const VLine = ({ invisible, kind = "default" }: LineProps) => {
  return (
    <hr
      aria-orientation="vertical"
      className={`vui line-vertical kind-${kind}`}
      style={invisible ? { visibility: "hidden" } : undefined}
    />
  );
};
