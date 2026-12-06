"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import type { CSSProperties, ReactNode } from "react";
import type { PopoverProps, PopoverTriggerProps } from "../types";
import { jo } from "../utils/jo";
import { isTriggerDisabled, overlayTriggerProps, resolvePayloadContent } from "../utils/overlay";
import { stopPopupClick } from "../utils/popupClick";
import { Card } from "./Card";
import { ScrollArea } from "./ScrollArea";
import { VGroup } from "./VGroup";

export const Popover = <Payload = unknown,>({
  state,
  defaultOpen,
  modal = false,
  openOnHover = false,
  delay = 100,
  closeDelay = 0,
  handle,
  children,
  trigger,
  nativeButton = true,
  side = "bottom",
  align = "center",
  cardProps = {},
  anchor,
  collisionAvoidance,
  collisionBoundary,
  collisionPadding,
  ariaLabel,
  initialFocus,
  finalFocus,
}: PopoverProps<Payload>) => {
  // Default card props
  const {
    size = "sm",
    pad = "sm",
    gap = "sm",
    className: cardClassName,
    ...restCardProps
  } = cardProps;
  const boundaryMaxWidth =
    collisionBoundary &&
    typeof collisionBoundary === "object" &&
    !Array.isArray(collisionBoundary) &&
    !("nodeType" in collisionBoundary) &&
    collisionBoundary.width > 0
      ? collisionBoundary.width
      : undefined;

  const renderBody = (content: ReactNode) => (
    <>
      {trigger !== undefined && trigger !== null && trigger !== false && (
        <BasePopover.Trigger
          disabled={isTriggerDisabled(trigger)}
          nativeButton={nativeButton}
          openOnHover={openOnHover}
          delay={delay}
          closeDelay={closeDelay}
          {...overlayTriggerProps(trigger)}
        />
      )}

      <BasePopover.Portal>
        <BasePopover.Positioner
          anchor={anchor}
          side={side}
          align={align}
          collisionAvoidance={collisionAvoidance}
          collisionBoundary={collisionBoundary}
          collisionPadding={collisionPadding}
          sideOffset={4}
          alignOffset={0}
          className={jo([
            "vui-popup-positioner",
            restCardProps.w === "full" && "vui-popup-positioner-full",
          ])}
          style={
            boundaryMaxWidth !== undefined
              ? ({ "--vui-popup-max-w": `${boundaryMaxWidth}px` } as CSSProperties)
              : undefined
          }
        >
          <BasePopover.Popup
            {...(ariaLabel && { "aria-label": ariaLabel })}
            onClick={stopPopupClick}
            initialFocus={initialFocus}
            finalFocus={finalFocus}
            render={
              <Card
                kind="elevated"
                className={jo(["vui-popup animation-slide-up-down", cardClassName])}
                {...restCardProps}
              />
            }
          >
            <ScrollArea>
              <VGroup gap={gap} pad={pad} size={size}>
                {content}
              </VGroup>
            </ScrollArea>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </>
  );

  return (
    <BasePopover.Root
      {...(state ? { open: state[0], onOpenChange: state[1] } : { defaultOpen })}
      modal={modal}
      handle={handle}
    >
      {resolvePayloadContent(children, renderBody)}
    </BasePopover.Root>
  );
};

export const PopoverTrigger = <Payload = unknown,>({
  handle,
  payload,
  disabled,
  nativeButton = true,
  openOnHover = false,
  delay = 100,
  closeDelay = 0,
  children,
}: PopoverTriggerProps<Payload>) => (
  <BasePopover.Trigger
    handle={handle}
    payload={payload}
    disabled={disabled || isTriggerDisabled(children)}
    nativeButton={nativeButton}
    openOnHover={openOnHover}
    delay={delay}
    closeDelay={closeDelay}
    {...overlayTriggerProps(children)}
  />
);

export const createPopoverHandle = BasePopover.createHandle;
