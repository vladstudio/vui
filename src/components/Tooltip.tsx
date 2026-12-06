"use client";

import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import type { ReactNode } from "react";
import type { TooltipProps, TooltipProviderProps, TooltipTriggerProps } from "../types";
import { resolvePayloadContent } from "../utils/overlay";

export const TooltipProvider = ({
  children,
  delay = 600,
  closeDelay = 1000,
  timeout,
}: TooltipProviderProps) => (
  <BaseTooltip.Provider delay={delay} closeDelay={closeDelay} timeout={timeout}>
    {children}
  </BaseTooltip.Provider>
);

export const Tooltip = <Payload = unknown,>({
  children,
  content,
  side = "top",
  delay,
  closeDelay,
  showArrow = false,
  handle,
  useViewport = false,
}: TooltipProps<Payload>) => {
  if (!content) {
    return <>{children}</>;
  }

  const hasTrigger = children !== undefined && children !== null && children !== false;

  const renderBody = (resolvedContent: ReactNode) => (
    <>
      {hasTrigger && (
        <BaseTooltip.Trigger
          {...(delay !== undefined && { delay })}
          {...(closeDelay !== undefined && { closeDelay })}
          render={<span className="vui-tooltip-trigger">{children}</span>}
        />
      )}

      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={4} className="vui-tooltip-positioner">
          <BaseTooltip.Popup className="vui vui-tooltip-popup animation-slide-up-down">
            {showArrow && <BaseTooltip.Arrow className="vui-tooltip-arrow" />}
            {useViewport ? (
              <BaseTooltip.Viewport>{resolvedContent}</BaseTooltip.Viewport>
            ) : (
              resolvedContent
            )}
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </>
  );

  return (
    <BaseTooltip.Root handle={handle}>
      {resolvePayloadContent(content, renderBody)}
    </BaseTooltip.Root>
  );
};

export const TooltipTrigger = <Payload = unknown,>({
  handle,
  payload,
  delay,
  closeDelay,
  children,
}: TooltipTriggerProps<Payload>) => (
  <BaseTooltip.Trigger
    handle={handle}
    payload={payload}
    {...(delay !== undefined && { delay })}
    {...(closeDelay !== undefined && { closeDelay })}
    render={<span className="vui-tooltip-trigger">{children}</span>}
  />
);

export const createTooltipHandle = BaseTooltip.createHandle;
