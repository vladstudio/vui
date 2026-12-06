"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { useRef, type ReactNode } from "react";
import type { DialogProps, DialogTriggerProps } from "../types";
import {
  isTriggerDisabled,
  keepKeysInModal,
  overlayOpenChange,
  overlayTriggerProps,
  resolvePayloadContent,
} from "../utils/overlay";
import { Button } from "./Button";
import { IconX } from "./Icon";
import { OverlayFrame } from "./OverlayFrame";
import { VGroup } from "./VGroup";

export const Dialog = <Payload = unknown,>({
  state,
  defaultOpen,
  modal = true,
  dismissible = true,
  handle,
  children,
  trigger,
  header,
  footer,
  w = 20,
  h = null,
  gap = "sm",
  finalFocus,
}: DialogProps<Payload>) => {
  const popupRef = useRef<HTMLDivElement>(null);

  const renderBody = (content: ReactNode) => (
    <>
      {trigger && (
        <BaseDialog.Trigger
          disabled={isTriggerDisabled(trigger)}
          {...overlayTriggerProps(trigger)}
        />
      )}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="vui-dialog-backdrop" />
        <BaseDialog.Popup
          ref={popupRef}
          finalFocus={finalFocus}
          onKeyDown={modal ? keepKeysInModal : undefined}
          render={<VGroup pad="sm" w={w} h={h} className="vui-dialog-popup" align="stretch" />}
        >
          <OverlayFrame
            Title={BaseDialog.Title}
            header={header}
            footer={footer}
            gap={gap}
            contentClassName="vui-dialog-content"
            close={
              <BaseDialog.Close
                disabled={!dismissible}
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
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </>
  );

  const handleOpenChange = overlayOpenChange(dismissible, state?.[1]);

  return (
    <BaseDialog.Root
      {...(state ? { open: state[0] } : { defaultOpen })}
      onOpenChange={(open, details) => {
        if (
          !open &&
          dismissible &&
          document.activeElement instanceof HTMLElement &&
          popupRef.current?.contains(document.activeElement)
        ) {
          document.activeElement.blur();
        }
        handleOpenChange(open, details);
      }}
      modal={modal}
      disablePointerDismissal={!dismissible}
      handle={handle}
    >
      {resolvePayloadContent(children, renderBody)}
    </BaseDialog.Root>
  );
};

export const DialogTrigger = <Payload = unknown,>({
  handle,
  payload,
  disabled,
  children,
}: DialogTriggerProps<Payload>) => (
  <BaseDialog.Trigger
    handle={handle}
    payload={payload}
    disabled={disabled || isTriggerDisabled(children)}
    {...overlayTriggerProps(children)}
  />
);

export const createDialogHandle = BaseDialog.createHandle;
