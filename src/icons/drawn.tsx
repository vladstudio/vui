// Icons whose drawing is code rather than data, such as SMIL animation or per-instance element ids.
import { useId } from "react";

import type { IconProps } from "../types";
import { renderIcon } from "./createIcon";

/** Three dots, centered on `x`, that show one, two, then all three, fading in a dot every second. */
function RunningDots({ x, y, strokeWidth }: { x: number; y: number; strokeWidth: number }) {
  return [x - 3, x, x + 3].map((dotX, i) => (
    <line key={dotX} x1={dotX} x2={dotX} y1={y} y2={y} strokeWidth={strokeWidth * 1.5}>
      {i > 0 && (
        // Fades in over 0.3s at second `i` and out over the loop's last 0.3s.
        <animate
          attributeName="opacity"
          values="0;0;1;1;0"
          keyTimes={`0;${i / 3};${(i + 0.3) / 3};0.9;1`}
          dur="3s"
          repeatCount="indefinite"
        />
      )}
    </line>
  ));
}

/** The chat bubble with `RunningDots` centered in it. */
export function IconChatBubbleRunning(props: IconProps) {
  return renderIcon(props, ({ strokeWidth }) => (
    <>
      <path d="M13.75,2.75H4.25c-1.105,0-2,.895-2,2v11.5l3.75-3h7.75c1.105,0,2-.895,2-2V4.75c0-1.105-.895-2-2-2Z" />
      <RunningDots x={9} y={8} strokeWidth={strokeWidth} />
    </>
  ));
}
IconChatBubbleRunning.isIcon = true;

/** A ring fading out from its bottom dot; its gradients need ids unique to each instance. */
export function IconLoader2(props: IconProps) {
  const id = useId();
  return renderIcon(props, ({ primary }) => (
    <>
      <defs>
        <linearGradient
          id={`${id}-a`}
          gradientUnits="userSpaceOnUse"
          x1="9"
          x2="9"
          y1="2.5"
          y2="16.25"
        >
          <stop stopColor={primary} stopOpacity=".5" />
          <stop offset="1" stopColor={primary} />
        </linearGradient>
        <linearGradient
          id={`${id}-b`}
          gradientUnits="userSpaceOnUse"
          x1="9"
          x2="9"
          y1="2.5"
          y2="16.25"
        >
          <stop stopColor={primary} stopOpacity=".5" />
          <stop offset="1" stopColor={primary} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M9 16.25C13.0041 16.25 16.25 13.0041 16.25 9C16.25 4.99594 13.0041 1.75 9 1.75"
        stroke={`url(#${id}-a)`}
        strokeLinejoin="miter"
      />
      <path
        d="M9 16.25C4.99594 16.25 1.75 13.0041 1.75 9C1.75 4.99594 4.99594 1.75 9 1.75"
        stroke={`url(#${id}-b)`}
        strokeLinejoin="miter"
      />
      <circle cx="9" cy="16.25" r="0.75" fill={primary} stroke="none" />
    </>
  ));
}
IconLoader2.isIcon = true;

/** The terminal prompt with its cursor replaced by `RunningDots`. */
export function IconTerminalRunning(props: IconProps) {
  return renderIcon(props, ({ strokeWidth }) => (
    <>
      <polyline points="2.75 14.25 8 9 2.75 3.75" />
      <RunningDots x={12} y={14.25} strokeWidth={strokeWidth} />
    </>
  ));
}
IconTerminalRunning.isIcon = true;
