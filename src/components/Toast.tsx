"use client";

import { Toast as BaseToast } from "@base-ui/react/toast";
import { useEffect, type ReactNode } from "react";
import type { ToastProps } from "../types";
import { Button } from "./Button";
import { Group } from "./Group";
import { IconX } from "./Icon";
import { Spinner } from "./Spinner";
import { VGroup } from "./VGroup";

type BaseToastManager = ReturnType<typeof BaseToast.useToastManager>;
type ToastAddOptions = Parameters<BaseToastManager["add"]>[0];
type ToastUpdateOptions = Exclude<
  Parameters<BaseToastManager["update"]>[1],
  (...args: never[]) => unknown
>;
type ToastPromiseOptions<Value> = {
  loading: string | ToastUpdateOptions;
  success: string | ToastUpdateOptions | ((result: Value) => string | ToastUpdateOptions);
  error: string | ToastUpdateOptions | ((error: unknown) => string | ToastUpdateOptions);
};

type ToastAction = { label: string; onClick: () => void };

type ToastManager = Omit<BaseToastManager, "add" | "update" | "promise"> & {
  add: (options: ToastAddOptions) => string;
  update: (toastId: string, options: ToastUpdateOptions) => void;
  promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value>) => Promise<Value>;
  show: (content: ReactNode) => void;
  error: (content: ReactNode) => string;
};

let activeToastIds = new Set<string>();

const ToastList = ({ swipeDirection }: { swipeDirection?: ToastProps["swipeDirection"] }) => {
  const { toasts, close } = BaseToast.useToastManager();
  useEffect(() => {
    activeToastIds = new Set(toasts.map((t) => t.id));
  }, [toasts]);
  useEffect(() => () => activeToastIds.clear(), []);
  return (
    <>
      {toasts.map((toast) => (
        <BaseToast.Root
          key={toast.id}
          toast={toast}
          swipeDirection={swipeDirection}
          className="vui-toast-root"
        >
          <BaseToast.Content className="vui-toast-content">
            <Group className="vui-toast-card" pad="xs" align="start">
              <Group isMax pad={["md", "lg"]} gap="sm" align="center">
                {toast.type === "loading" && <Spinner noShrink />}
                <VGroup isMax gap="xs">
                  {toast.title && <BaseToast.Title className="vui-toast-title" />}
                  {toast.description && <BaseToast.Description className="vui-toast-description" />}
                  {toast.actionProps && (
                    <BaseToast.Action
                      render={
                        <Button kind="bordered" size="xs">
                          {toast.actionProps.children}
                        </Button>
                      }
                    />
                  )}
                </VGroup>
              </Group>
              <Button
                kind="ghost"
                size="xs"
                pad="sm"
                ariaLabel="Close"
                onClick={() => close(toast.id)}
              >
                <IconX size="xs" kind="accent" />
              </Button>
            </Group>
          </BaseToast.Content>
        </BaseToast.Root>
      ))}
    </>
  );
};

const manager = BaseToast.createToastManager();

type ToastOptions = {
  /** The id of a toast to turn into this one in place, such as one `toast.loading` returned. */
  replaces?: string;
  title?: ReactNode;
  action?: ToastAction;
};

const showToast = (
  content: ReactNode,
  type: "default" | "error",
  { replaces, title, action }: ToastOptions = {},
) => {
  const options: ToastAddOptions = {
    description: content,
    type,
    timeout: type === "error" ? 10000 : 2222,
    ...(title !== undefined && { title }),
    actionProps: action ? { children: action.label, onClick: action.onClick } : undefined,
  };
  if (replaces && activeToastIds.has(replaces)) {
    manager.update(replaces, options);
    return replaces;
  }
  const id = manager.add(options);
  activeToastIds.add(id);
  return id;
};

/**
 * Shows a toast from outside React, through the mounted `ToastProvider`, and returns its id.
 * `replaces` turns an earlier toast into this one in place, or adds a new one if it was already dismissed.
 */
export const toast = Object.assign(
  (content: ReactNode, options?: ToastOptions) => showToast(content, "default", options),
  {
    /** Like `toast`, styled as an error and kept longer, so there is time to read it. */
    error: (content: ReactNode, options?: ToastOptions) => showToast(content, "error", options),
    /** A toast with a spinner that stays until it is replaced (`replaces`) or closed. */
    loading: (content: ReactNode) => {
      const id = manager.add({ description: content, type: "loading" });
      activeToastIds.add(id);
      return id;
    },
    close: (id: string) => {
      activeToastIds.delete(id);
      manager.close(id);
    },
  },
);

export const ToastProvider = ({
  children,
  timeout = 2222,
  limit = 3,
  swipeDirection,
}: ToastProps) => (
  <BaseToast.Provider timeout={timeout} limit={limit} toastManager={manager}>
    {children}
    <BaseToast.Portal>
      <BaseToast.Viewport className="vui-toast-viewport">
        <ToastList swipeDirection={swipeDirection} />
      </BaseToast.Viewport>
    </BaseToast.Portal>
  </BaseToast.Provider>
);

const baseToastManager = BaseToast.useToastManager;

export const useToast = (): ToastManager => {
  const manager = baseToastManager();

  return {
    ...manager,
    add: (options) => manager.add(options),
    update: (toastId, options) => manager.update(toastId, options),
    promise: (promise, options) => manager.promise(promise, options),
    show: (content: ReactNode) => manager.add({ description: content, timeout: 2222 }),
    error: (content: ReactNode) =>
      manager.add({ description: content, type: "error", timeout: 10000 }),
  };
};
