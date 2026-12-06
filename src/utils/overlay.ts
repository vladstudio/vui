import { createElement, isValidElement, type KeyboardEvent, type ReactNode } from "react";

/**
 * A modal overlay is its own screen, so the keys pressed in it never reach the page's document listeners, such as its
 * hotkeys. Escape and Tab pass: Base UI also handles them on the document, to close nested popups and trap focus.
 */
export const keepKeysInModal = (event: KeyboardEvent) => {
  if (event.key !== "Escape" && event.key !== "Tab") event.stopPropagation();
};

/** A non-dismissible overlay closes only when its owner closes it: Base UI's close requests are cancelled. */
export const overlayOpenChange =
  (dismissible: boolean, setOpen?: (open: boolean) => void) =>
  (open: boolean, details: { cancel: () => void }) => {
    if (!open && !dismissible) details.cancel();
    else setOpen?.(open);
  };

/**
 * Passes a ReactElement directly to Base UI's `render` prop so Base UI merges refs, className, style, and event
 * handlers cleanly; falls back to a non-button `<span>` for text/primitive triggers.
 */
export const overlayTriggerProps = (trigger: ReactNode) =>
  isValidElement(trigger)
    ? { render: trigger }
    : { nativeButton: false as const, render: createElement("span", undefined, trigger) };

/** Resolves either static `ReactNode` content or a payload render-prop for detached overlay handles. */
export const resolvePayloadContent = <Payload>(
  content: ReactNode | ((arg: { payload: Payload | undefined }) => ReactNode),
  renderBody: (resolved: ReactNode) => ReactNode,
) =>
  typeof content === "function"
    ? ({ payload }: { payload: Payload | undefined }) => renderBody(content({ payload }))
    : renderBody(content);

/** Whether a trigger element is disabled or pending, so Base UI's trigger mirrors it. */
export const isTriggerDisabled = (trigger: ReactNode): boolean =>
  isValidElement<{ disabled?: boolean; isPending?: boolean }>(trigger) &&
  Boolean(trigger.props.disabled || trigger.props.isPending);
