"use client";

import { Field } from "@base-ui/react/field";
import type { CSSProperties } from "react";
import { useState } from "react";
import type { TextareaProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";
import { FieldShell } from "./FieldShell";
import { VGroup } from "./VGroup";

export const Textarea = ({
  ref,
  kind = "default",
  label,
  ariaLabel,
  name = "textarea",
  hint,
  error,
  validate,
  validationMode,
  state,
  defaultValue = "",
  className,
  style: rawStyle,
  groupProps,
  actions = {},
  autoHeight = true,
  isMono = false,
  topSlot,
  bottomSlot,
  ...props
}: TextareaProps) => {
  const [{ isMax, ...baseProps }, rest] = splitBaseProps(props);
  const base = getBaseProps(baseProps);
  // `field-sizing: content` ignores `rows`, so `rows` becomes the minimum height, within the cap.
  const fieldStyle: CSSProperties | undefined = autoHeight
    ? {
        minHeight: `min(${rest.rows ?? 2}lh, var(--vui-textarea-max-h))`,
        ...(rawStyle as CSSProperties | undefined),
        fieldSizing: "content",
      }
    : (rawStyle as CSSProperties | undefined);

  // useState always runs; `state || fallback` picks the controlled tuple when
  // provided. This avoids the conditional-hook footgun.
  const fallback = useState(defaultValue);
  const [value, setValue] = state || fallback;

  return (
    <FieldShell
      label={label}
      hint={hint}
      name={name}
      error={error}
      validate={validate}
      validationMode={validationMode}
      actions={actions}
      size={baseProps.size}
      groupProps={isMax === undefined ? groupProps : { isMax, ...groupProps }}
    >
      <VGroup
        gap="xs"
        size={baseProps.size}
        className={jo(["vui textarea input", `input-${kind}`, base.className])}
        style={base.style}
      >
        {topSlot}
        <Field.Control
          render={
            <textarea
              ref={ref}
              name={name}
              aria-label={ariaLabel}
              {...(state ? { value, onChange: (e) => setValue(e.target.value) } : { defaultValue })}
              className={jo(["base-input", isMono && "is-mono", className])}
              style={fieldStyle}
              {...rest}
            />
          }
        />
        {bottomSlot}
      </VGroup>
    </FieldShell>
  );
};
