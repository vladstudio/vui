"use client";

import { getBaseProps } from "./Base";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { isValidElement, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import type {
  LineProps,
  MenuCheckboxItemProps,
  MenuItemProps,
  MenuLinkItemProps,
  MenuProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuTriggerProps,
  SizePreset,
} from "../types";
import { eventHandler } from "../utils/eventHandler";
import { isTriggerDisabled, overlayTriggerProps, resolvePayloadContent } from "../utils/overlay";
import { stopPopupClick } from "../utils/popupClick";
import { Group } from "./Group";
import { IconCheck } from "./Icon";
import { Line } from "./Line";
import { MenuButton } from "./MenuButton";
import { ScrollArea } from "./ScrollArea";
import { Text } from "./Text";
import { VCard } from "./VCard";

type BaseUIKeyboardEvent = KeyboardEvent & { preventBaseUIHandler: () => void };

// FilterProvider enables item filtering for the Root or SubmenuRoot it wraps.
const withFilter = (filterable: boolean | undefined, root: ReactElement) =>
  filterable ? (
    <BaseMenu.FilterProvider autoHighlight="always">{root}</BaseMenu.FilterProvider>
  ) : (
    root
  );

// Keys a field inside a menu leaves to the menu: closing it, leaving the field, and moving to the items.
const MENU_KEYS = new Set(["Escape", "Tab", "ArrowUp", "ArrowDown"]);

/**
 * Lets a field inside a menu, such as a tag name in a submenu, take what is typed: the menu's type-ahead would
 * otherwise read printable keys as a jump to an item.
 */
const keepTypingInFields = (event: BaseUIKeyboardEvent) => {
  const target = event.target as HTMLElement;
  const isField =
    target.isContentEditable ||
    target instanceof HTMLTextAreaElement ||
    (target instanceof HTMLInputElement &&
      !["checkbox", "radio", "button", "submit"].includes(target.type));
  if (isField && !MENU_KEYS.has(event.key)) event.preventBaseUIHandler();
};

const MenuPopup = ({
  align,
  side,
  cardProps,
  filterable,
  noResultsMessage = "No results",
  children,
}: Omit<MenuProps, "trigger" | "children"> & { children: ReactNode }) => (
  <BaseMenu.Portal>
    <BaseMenu.Positioner align={align} side={side} sideOffset={4} className="vui-popup-positioner">
      <BaseMenu.Popup
        onClick={stopPopupClick}
        onKeyDown={keepTypingInFields}
        render={<VCard kind="elevated" {...cardProps} />}
        className="vui-popup animation-slide-up-down"
      >
        {filterable && (
          <BaseMenu.Input
            className="vui input input-secondary size-xs pad-xs vui-menu-filter"
            placeholder="Filter..."
          />
        )}
        <ScrollArea>
          {filterable ? (
            <BaseMenu.List render={<Group isVertical />}>{children}</BaseMenu.List>
          ) : (
            children
          )}
          {filterable && (
            <BaseMenu.Empty>
              <Text size="xs" kind="muted" {...getBaseProps({ pad: ["sm", "md"] })}>
                {noResultsMessage}
              </Text>
            </BaseMenu.Empty>
          )}
        </ScrollArea>
      </BaseMenu.Popup>
    </BaseMenu.Positioner>
  </BaseMenu.Portal>
);

export const Menu = <Payload = unknown,>({
  trigger,
  ariaLabel,
  openOnHover,
  delay,
  closeDelay,
  handle,
  cardProps,
  state,
  children,
  ...props
}: MenuProps<Payload>) => {
  const renderBody = (content: ReactNode) => (
    <>
      {trigger !== undefined && trigger !== null && trigger !== false && (
        <BaseMenu.Trigger
          nativeButton={!isValidElement(trigger) || trigger.type !== MenuItem}
          {...(ariaLabel && { "aria-label": ariaLabel })}
          disabled={isTriggerDisabled(trigger)}
          {...{ openOnHover, delay, closeDelay }}
          {...overlayTriggerProps(trigger)}
        />
      )}
      <MenuPopup {...props} cardProps={{ pad: "sm", ...cardProps }}>
        {content}
      </MenuPopup>
    </>
  );

  return withFilter(
    props.filterable,
    <BaseMenu.Root {...(state && { open: state[0], onOpenChange: state[1] })} handle={handle}>
      {resolvePayloadContent(children, renderBody)}
    </BaseMenu.Root>,
  );
};

export const MenuTrigger = <Payload = unknown,>({
  handle,
  payload,
  disabled,
  openOnHover = false,
  delay = 100,
  closeDelay = 0,
  children,
}: MenuTriggerProps<Payload>) => (
  <BaseMenu.Trigger
    handle={handle}
    payload={payload}
    disabled={disabled || isTriggerDisabled(children)}
    openOnHover={openOnHover}
    delay={delay}
    closeDelay={closeDelay}
    {...overlayTriggerProps(children)}
  />
);

export const createMenuHandle = BaseMenu.createHandle;

export const MenuItem = ({
  children,
  render,
  label,
  closeOnClick,
  disabled,
  onClick,
  ...props
}: MenuItemProps) => (
  <BaseMenu.Item
    label={label}
    closeOnClick={closeOnClick}
    // On the item too, so Base UI ignores its clicks and Enter while keyboard navigation can still reach it.
    disabled={disabled}
    // MenuButton renders a native <button> when no inner `render` is supplied
    // (the onClick-only case); tell Base UI so it keeps native button behavior
    // instead of layering non-native role/aria attributes onto a real <button>.
    // When `render` is supplied (e.g. a wouter <Link> -> <a>) the final element
    // is non-button, so nativeButton stays false (Base UI's default).
    nativeButton={!render}
    render={
      <MenuButton
        {...props}
        onClick={onClick && eventHandler(onClick)}
        disabled={disabled}
        render={render}
      >
        {children}
      </MenuButton>
    }
  />
);

export const MenuGroup = ({
  label,
  trailing,
  children,
}: {
  label: ReactNode;
  trailing?: ReactNode;
  children: ReactNode;
}) => (
  <BaseMenu.Group render={<Group isVertical />} className="vui-menu-group">
    <BaseMenu.GroupLabel render={<Group pad={["xs", "sm"]} align="center" justify="between" />}>
      <Text size="xs" kind="muted">
        {label}
      </Text>
      {trailing}
    </BaseMenu.GroupLabel>
    {children}
  </BaseMenu.Group>
);

/** A submenu's trigger is itself an item: a `MenuItem` trigger renders as its button, not as a second item. */
const submenuTrigger = (trigger: MenuProps["trigger"]) => {
  if (!isValidElement<MenuItemProps>(trigger) || trigger.type !== MenuItem)
    return { element: trigger, isNative: false, label: undefined, disabled: undefined };
  const { label, closeOnClick: _closeOnClick, children, ...buttonProps } = trigger.props;
  return {
    element: <MenuButton {...buttonProps}>{children}</MenuButton>,
    isNative: !buttonProps.render,
    label,
    disabled: buttonProps.disabled,
  };
};

export const MenuSubmenu = ({
  trigger,
  ariaLabel,
  openOnHover,
  delay,
  closeDelay,
  align = "center",
  cardProps,
  state,
  children,
  ...props
}: MenuProps) => {
  const { element, isNative, label, disabled } = submenuTrigger(trigger);
  return withFilter(
    props.filterable,
    <BaseMenu.SubmenuRoot {...(state && { open: state[0], onOpenChange: state[1] })}>
      <BaseMenu.SubmenuTrigger
        nativeButton={isNative}
        label={label}
        disabled={disabled}
        {...(ariaLabel && { "aria-label": ariaLabel })}
        {...{ openOnHover, delay, closeDelay }}
        {...overlayTriggerProps(element)}
      />
      <MenuPopup {...props} align={align} cardProps={{ pad: "sm", ...cardProps }}>
        {typeof children === "function" ? children({ payload: undefined }) : children}
      </MenuPopup>
    </BaseMenu.SubmenuRoot>,
  );
};

const renderMenuToggleButton = (
  {
    disabled,
    className,
    size,
    kbd,
    children,
  }: {
    disabled?: boolean;
    className?: string;
    size?: SizePreset;
    kbd?: string | readonly string[];
    children: ReactNode;
  },
  indicator: ReactNode,
) => (
  <MenuButton disabled={disabled} className={className} size={size} kbd={kbd}>
    {indicator}
    {children}
  </MenuButton>
);

export const MenuCheckboxItem = ({
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  closeOnClick,
  className,
  size,
  kbd,
  children,
}: MenuCheckboxItemProps) => (
  <BaseMenu.CheckboxItem
    checked={checked}
    defaultChecked={defaultChecked}
    onCheckedChange={onCheckedChange}
    disabled={disabled}
    closeOnClick={closeOnClick}
    nativeButton
    render={renderMenuToggleButton(
      { disabled, className, size, kbd, children },
      <span className="vui-menu-check-slot">
        <BaseMenu.CheckboxItemIndicator>
          <IconCheck size="xs" />
        </BaseMenu.CheckboxItemIndicator>
      </span>,
    )}
  />
);

export const MenuRadioGroup = ({
  value,
  defaultValue,
  onValueChange,
  disabled,
  children,
}: MenuRadioGroupProps) => (
  <BaseMenu.RadioGroup
    value={value}
    defaultValue={defaultValue}
    onValueChange={onValueChange}
    disabled={disabled}
  >
    {children}
  </BaseMenu.RadioGroup>
);

export const MenuRadioItem = ({
  value,
  disabled,
  closeOnClick,
  className,
  size,
  kbd,
  children,
}: MenuRadioItemProps) => (
  <BaseMenu.RadioItem
    value={value}
    disabled={disabled}
    closeOnClick={closeOnClick}
    nativeButton
    render={renderMenuToggleButton(
      { disabled, className, size, kbd, children },
      <span className="vui-menu-check-slot">
        <BaseMenu.RadioItemIndicator>
          <IconCheck size="xs" />
        </BaseMenu.RadioItemIndicator>
      </span>,
    )}
  />
);

export const MenuLinkItem = ({
  href,
  target,
  rel,
  disabled,
  closeOnClick,
  className,
  size,
  kbd,
  children,
}: MenuLinkItemProps) => (
  <BaseMenu.LinkItem
    href={href}
    target={target}
    rel={rel}
    closeOnClick={closeOnClick}
    aria-disabled={disabled || undefined}
    render={
      <MenuButton
        defaultTagName="a"
        disabled={disabled}
        className={className}
        size={size}
        kbd={kbd}
      >
        {children}
      </MenuButton>
    }
  />
);

export const MenuSeparator = (props: LineProps) => (
  <BaseMenu.Separator render={<Line {...props} />} />
);
