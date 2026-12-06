"use client";

import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import { useRef, type ReactNode } from "react";
import type { AlertDialogProps, AlertDialogTriggerProps } from "../types";
import {
  isTriggerDisabled,
  keepKeysInModal,
  overlayTriggerProps,
  resolvePayloadContent,
} from "../utils/overlay";
import { Button } from "./Button";
import { IconX } from "./Icon";
import { OverlayFrame } from "./OverlayFrame";
import { VGroup } from "./VGroup";

export const AlertDialog = <Payload = unknown,>({
  state,
  defaultOpen,
  handle,
  children,
  trigger,
  header,
  footer,
  w = 20,
  h = null,
  gap = "sm",
  finalFocus,
}: AlertDialogProps<Payload>) => {
  const popupRef = useRef<HTMLDivElement>(null);

  const renderBody = (content: ReactNode) => (
    <>
      {trigger && (
        <BaseAlertDialog.Trigger
          disabled={isTriggerDisabled(trigger)}
          {...overlayTriggerProps(trigger)}
        />
      )}
      <BaseAlertDialog.Portal>
        <BaseAlertDialog.Backdrop className="vui-dialog-backdrop" />
        <BaseAlertDialog.Popup
          ref={popupRef}
          finalFocus={finalFocus}
          onKeyDown={keepKeysInModal}
          render={<VGroup pad="sm" w={w} h={h} className="vui-dialog-popup" align="stretch" />}
        >
          <OverlayFrame
            Title={BaseAlertDialog.Title}
            header={header}
            footer={footer}
            gap={gap}
            contentClassName="vui-dialog-content"
            close={
              <BaseAlertDialog.Close
                render={
                  <Button kind="ghost" pad="sm" ariaLabel="Close">
                    <IconX size="xs" />
                  </Button>
                }
              />
            }
          >
            {content}
          </OverlayFrame>
        </BaseAlertDialog.Popup>
      </BaseAlertDialog.Portal>
    </>
  );

  return (
    <BaseAlertDialog.Root
      {...(state
        ? {
            open: state[0],
            onOpenChange: (open) => {
              if (
                !open &&
                document.activeElement instanceof HTMLElement &&
                popupRef.current?.contains(document.activeElement)
              ) {
                document.activeElement.blur();
              }
              state[1](open);
            },
          }
        : { defaultOpen })}
      handle={handle}
    >
      {resolvePayloadContent(children, renderBody)}
    </BaseAlertDialog.Root>
  );
};

export const AlertDialogTrigger = <Payload = unknown,>({
  handle,
  payload,
  disabled,
  children,
}: AlertDialogTriggerProps<Payload>) => (
  <BaseAlertDialog.Trigger
    handle={handle}
    payload={payload}
    disabled={disabled || isTriggerDisabled(children)}
    {...overlayTriggerProps(children)}
  />
);

export const createAlertDialogHandle = BaseAlertDialog.createHandle;
