"use client";

import { useRender } from "@base-ui/react/use-render";
import type { ButtonHTMLAttributes, ReactElement, Ref } from "react";
import type { ButtonBaseProps } from "../types";
import { jo } from "../utils/jo";
import { derivedPadAxis, BUTTON_SIDE_STEPS } from "../utils/responsive";
import { getBaseProps, splitBaseProps } from "./Base";
import { iconPadClasses } from "./Button";
import { Kbd } from "./Kbd";
import { Max } from "./Max";

interface MenuButtonProps
  extends
    Omit<ButtonBaseProps, "focusableWhenDisabled" | "noShrink">,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {
  defaultTagName?: "button" | "a";
  render?: useRender.RenderProp;
  ref?: Ref<HTMLButtonElement>;
  /** A hotkey that does what the item does, or each of several, shown at its end. */
  kbd?: string | readonly string[];
}

export const MenuButton = ({
  kind = "ghost",
  isSelected = false,
  defaultTagName = "button",
  render,
  kbd,
  children,
  className,
  style,
  ref,
  ...props
}: MenuButtonProps) => {
  const [baseProps, buttonProps] = splitBaseProps(props);
  const base = getBaseProps(
    {
      ...baseProps,
      pad: derivedPadAxis(baseProps.size, baseProps.pad, kind === "link", BUTTON_SIDE_STEPS),
      gap: baseProps.gap ?? "sm",
    },
    style,
  );

  const classNames = jo([
    "vui button",
    `button-${kind}`,
    isSelected && "selected",
    ...iconPadClasses(children, Boolean(kbd)),
    base.className,
    className,
  ]);

  const content = kbd ? (
    <>
      {children}
      <Max />
      {[kbd].flat().map((hotkey) => (
        <Kbd key={hotkey}>{hotkey}</Kbd>
      ))}
    </>
  ) : (
    children
  );

  return useRender({
    defaultTagName,
    render,
    ref,
    props: {
      ...(render || defaultTagName !== "button" ? {} : { type: "button" }),
      ...buttonProps,
      className: classNames,
      style: base.style,
      children: content,
    },
  }) as ReactElement<{ className?: string }>;
};
