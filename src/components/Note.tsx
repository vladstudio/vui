"use client";

import type { NoteKind, NoteProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";
import { IconCircleCheck, IconCircleInfo, IconCircleWarning } from "./Icon";

const ICONS: Record<NoteKind, typeof IconCircleInfo> = {
  info: IconCircleInfo,
  success: IconCircleCheck,
  warning: IconCircleWarning,
  danger: IconCircleWarning,
  muted: IconCircleInfo,
};

/** A short message in the flow of a screen, such as a form's error or a hint about a setting. */
export const Note = ({ kind = "info", icon, className, style, children, ...props }: NoteProps) => {
  const [baseProps, rest] = splitBaseProps(props);
  const base = getBaseProps({ pad: "none", gap: "sm", ...baseProps }, style);
  const KindIcon = ICONS[kind];
  return (
    <div
      role={kind === "danger" ? "alert" : undefined}
      className={jo(["vui note", `kind-${kind}`, base.className, className])}
      style={base.style}
      {...rest}
    >
      <span className="note-icon">{icon ?? <KindIcon kind={kind} />}</span>
      <div className="note-text">{children}</div>
    </div>
  );
};
