"use client";

import type { LineProps } from "../types";

export const Line = ({ invisible, kind = "default" }: LineProps) => {
  return (
    <hr
      className={`vui line-horizontal kind-${kind}`}
      style={invisible ? { visibility: "hidden" } : undefined}
    />
  );
};
