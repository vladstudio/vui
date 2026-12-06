"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { Children, isValidElement, type ReactNode } from "react";
import type { ButtonProps } from "../types";
import { eventHandler } from "../utils/eventHandler";
import { jo } from "../utils/jo";
import { derivedPadAxis, BUTTON_SIDE_STEPS } from "../utils/responsive";
import { getBaseProps, splitBaseProps } from "./Base";
import { Morph } from "./Morph";
import { Spinner } from "./Spinner";

const isIcon = (node: unknown) =>
  isValidElement(node) && Boolean((node.type as { isIcon?: boolean }).isIcon);

/** Marks icon-only buttons (`icon-only` -> square `--pad-v`) or icon-hugging sides beside text
 *  (`icon-start`/`icon-end` -> `--pad-v-next`), ignoring spinners, hidden elements, and blank text. */
export const iconPadClasses = (children: ReactNode, hasTrailingSlot = false) => {
  const items = Children.toArray(children).filter(
    (c) =>
      !(typeof c === "string" && c.trim() === "") &&
      !(
        isValidElement(c) &&
        (c.type === Spinner || (c.props as { show?: unknown }).show === false)
      ),
  );
  if (items.length === 1 && !hasTrailingSlot && isIcon(items[0])) return ["icon-only"];
  return [isIcon(items[0]) && "icon-start", !hasTrailingSlot && isIcon(items.at(-1)) && "icon-end"];
};

function morphContent(children: ReactNode): ReactNode {
  const items = Children.toArray(children);
  if (!items.some(isValidElement)) return <Morph>{children}</Morph>;
  return items.map((item, i) =>
    isValidElement(item) || (typeof item === "string" && item.trim() === "") ? (
      item
    ) : (
      <Morph key={i}>{item}</Morph>
    ),
  );
}

export const Button = ({
  kind = "default",
  isSelected,
  isPending,
  className,
  as = "button",
  disabled,
  focusableWhenDisabled,
  children,
  ariaLabel,
  onClick,
  wrap,
  isInline,
  morph = false,
  style,
  ref,
  ...props
}: ButtonProps) => {
  const [baseProps, rest] = splitBaseProps(props);
  // A disabled filled button reads as unavailable in a plain bordered body instead of its strong colors.
  const strongKind = disabled && ["primary", "primary-danger", "ai-primary"].includes(kind);
  const base = getBaseProps(
    {
      ...baseProps,
      pad: derivedPadAxis(baseProps.size, baseProps.pad, kind === "link", BUTTON_SIDE_STEPS),
      gap: baseProps.gap ?? "sm",
    },
    style,
  );
  const classes = jo([
    "vui button",
    `button-${strongKind ? "bordered" : kind}`,
    isSelected && "selected",
    isPending && "is-pending",
    isInline && "is-inline",
    ...iconPadClasses(children),
    base.className,
    wrap && `wrap-${wrap}`,
    className,
  ]);

  const Component = as;
  const state = {
    disabled: disabled || isPending,
    // Focusable while pending, so a keyboard user keeps their place.
    focusableWhenDisabled: focusableWhenDisabled || isPending,
  };
  const busy = isPending || undefined;
  // After the content, which keeps its place in the tree, its size, and the button's name under the spinner.
  const spinner = isPending && <Spinner size={baseProps.size} aria-hidden />;
  const content = morph ? morphContent(children) : children;
  // A link stays a link: Base UI's button would give it `role="button"` and Space activation.
  if (as !== "button" && rest.href !== undefined) {
    // Unavailable: styled and announced as disabled, out of the tab order unless focusableWhenDisabled/pending, and a click doesn't navigate.
    const unavailable = state.disabled && {
      "aria-disabled": true,
      "data-disabled": "",
      ...(state.focusableWhenDisabled ? {} : { tabIndex: -1 }),
      onClick: (event: MouseEvent) => event.preventDefault(),
    };
    return (
      <Component
        ref={ref}
        className={classes}
        style={base.style}
        aria-label={ariaLabel}
        aria-busy={busy}
        {...rest}
        onClick={onClick && eventHandler(onClick)}
        {...unavailable}
      >
        {content}
        {spinner}
      </Component>
    );
  }
  return as === "button" ? (
    <BaseButton
      ref={ref}
      className={classes}
      style={base.style}
      {...state}
      onClick={onClick && eventHandler(onClick)}
      aria-label={ariaLabel}
      aria-busy={busy}
      {...rest}
    >
      {content}
      {spinner}
    </BaseButton>
  ) : (
    <BaseButton
      nativeButton={false}
      {...state}
      onClick={onClick && eventHandler(onClick)}
      render={
        <Component
          ref={ref}
          className={classes}
          style={base.style}
          aria-label={ariaLabel}
          aria-busy={busy}
          {...rest}
        />
      }
    >
      {content}
      {spinner}
    </BaseButton>
  );
};
