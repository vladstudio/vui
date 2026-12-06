"use client";

import { memo } from "react";
import type { CopyButtonProps } from "../types";
import { Button } from "./Button";
import { IconCopy } from "./Icon";
import { toast } from "./Toast";
import { Tooltip } from "./Tooltip";

const fallbackCopy = (data: string): boolean => {
  const textarea = document.createElement("textarea");
  textarea.value = data;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    const ok = document.execCommand("copy");
    return ok;
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
};

/** Copies `data` and says so in a toast, naming it `name` ("Link copied to clipboard."). */
export const copyToClipboard = (data: string, name: string) => {
  const capitalizeIfLowerCase = (str: string) =>
    /^[a-z]/.test(str) ? str.charAt(0).toUpperCase() + str.slice(1) : str;

  const onSuccess = () => toast(`${capitalizeIfLowerCase(name)} copied to clipboard.`);
  const onFailure = () => toast.error(`Could not copy ${name}`);
  const runFallback = () => (fallbackCopy(data) ? onSuccess() : onFailure());

  if (!navigator.clipboard?.writeText) {
    runFallback();
    return;
  }
  navigator.clipboard.writeText(data).then(onSuccess, runFallback);
};

export const CopyButton = memo(function CopyButton({
  children,
  data,
  name = "data",
  kind = "ghost",
  showTooltip = false,
  onClick,
  pad = "xs",
  size = "xs",
  ...props
}: CopyButtonProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    copyToClipboard(data, name);
    if (onClick) onClick();
  };

  return (
    <Tooltip content={showTooltip ? `Copy ${name}` : undefined}>
      <Button
        size={size}
        kind={kind}
        pad={pad}
        ariaLabel={children ? undefined : `Copy ${name}`}
        onClick={handleClick}
        {...props}
      >
        {children || <IconCopy size={size} kind="muted" />}
      </Button>
    </Tooltip>
  );
});
