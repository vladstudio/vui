"use client";

import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import { isValidElement, type ReactNode } from "react";
import type { ContextMenuItemProps, ContextMenuProps, MenuItemProps } from "../types";
import { overlayTriggerProps } from "../utils/overlay";
import { stopPopupClick } from "../utils/popupClick";
import { MenuItem } from "./Menu";
import { MenuButton } from "./MenuButton";
import { ScrollArea } from "./ScrollArea";
import { VCard } from "./VCard";

/** Calls `children` once mounted, which a menu's items are when it opens. */
const Lazy = ({ children }: { children: () => ReactNode }) => children();

const ContextMenuPopup = ({
  align = "start",
  cardProps = {},
  children,
}: Pick<ContextMenuProps, "children" | "cardProps"> & { align?: "start" | "center" | "end" }) => (
  <BaseContextMenu.Portal>
    <BaseContextMenu.Positioner align={align} className="vui-popup-positioner">
      <BaseContextMenu.Popup
        onClick={stopPopupClick}
        data-context-menu-popup
        render={<VCard kind="elevated" pad="sm" {...cardProps} />}
        className="animation-slide-up-down"
      >
        <ScrollArea>
          {typeof children === "function" ? <Lazy>{children}</Lazy> : children}
        </ScrollArea>
      </BaseContextMenu.Popup>
    </BaseContextMenu.Positioner>
  </BaseContextMenu.Portal>
);

export const ContextMenu = ({ trigger, children, cardProps = {}, state }: ContextMenuProps) => (
  <BaseContextMenu.Root {...(state && { open: state[0], onOpenChange: state[1] })}>
    <BaseContextMenu.Trigger {...overlayTriggerProps(trigger)} />
    <ContextMenuPopup cardProps={cardProps}>{children}</ContextMenuPopup>
  </BaseContextMenu.Root>
);

export const ContextMenuItem = ({
  children,
  onClick,
  closeOnClick,
  ...props
}: ContextMenuItemProps) => (
  <BaseContextMenu.Item
    closeOnClick={closeOnClick}
    // MenuButton renders a native <button>; tell base-ui so focus/disabled handling is correct.
    nativeButton
    onClick={onClick}
    render={<MenuButton {...props}>{children}</MenuButton>}
  />
);

/** A submenu's trigger is itself an item: a `ContextMenuItem` or `MenuItem` trigger renders as its button, not as a second item. */
const submenuTrigger = (trigger: ReactNode) => {
  if (isValidElement<ContextMenuItemProps>(trigger) && trigger.type === ContextMenuItem) {
    const { closeOnClick: _closeOnClick, children, ...buttonProps } = trigger.props;
    return {
      element: <MenuButton {...buttonProps}>{children}</MenuButton>,
      isNative: true,
      disabled: buttonProps.disabled,
    };
  }
  if (isValidElement<MenuItemProps>(trigger) && trigger.type === MenuItem) {
    const { label: _label, closeOnClick: _closeOnClick, children, ...buttonProps } = trigger.props;
    return {
      element: <MenuButton {...buttonProps}>{children}</MenuButton>,
      isNative: !buttonProps.render,
      disabled: buttonProps.disabled,
    };
  }
  return { element: trigger, isNative: false, disabled: undefined };
};

export const ContextMenuSubmenu = ({ trigger, children, cardProps, state }: ContextMenuProps) => {
  const { element, isNative, disabled } = submenuTrigger(trigger);
  return (
    <BaseContextMenu.SubmenuRoot {...(state && { open: state[0], onOpenChange: state[1] })}>
      <BaseContextMenu.SubmenuTrigger
        nativeButton={isNative}
        disabled={disabled}
        {...overlayTriggerProps(element)}
      />
      <ContextMenuPopup align="center" cardProps={cardProps}>
        {children}
      </ContextMenuPopup>
    </BaseContextMenu.SubmenuRoot>
  );
};

// Base UI's ContextMenu re-exports Menu's Group, CheckboxItem, RadioGroup, RadioItem, and Separator directly.
export {
  MenuCheckboxItem as ContextMenuCheckboxItem,
  MenuGroup as ContextMenuGroup,
  MenuRadioGroup as ContextMenuRadioGroup,
  MenuRadioItem as ContextMenuRadioItem,
  MenuSeparator as ContextMenuSeparator,
} from "./Menu";
