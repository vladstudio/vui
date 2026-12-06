"use client";

import { Field } from "@base-ui/react/field";
import type { GroupProps, InputProps } from "../types";
import { jo } from "../utils/jo";
import { derivedPadAxis } from "../utils/responsive";
import { getBaseProps, splitBaseProps } from "./Base";
import { FieldShell } from "./FieldShell";

export const Input = ({
  ref,
  kind = "default",
  label,
  name = "text",
  hint,
  error,
  validate,
  validationMode,
  state,
  defaultValue = "",
  className,
  style,
  groupProps,
  type = "text",
  actions = {},
  ariaLabel,
  leftSlot,
  rightSlot,
  isMono = false,
  ...props
}: InputProps) => {
  const [baseProps, domProps] = splitBaseProps(props);
  const { size, pad, h, min_h, max_h, isPill, ...layoutProps } = baseProps;
  const base = getBaseProps(
    {
      size,
      pad: derivedPadAxis(size, pad),
      h,
      min_h,
      max_h,
      isPill,
      gap: "sm",
    },
    style,
  );
  const resolvedGroupProps: Partial<GroupProps> = {
    ...groupProps,
    ...layoutProps,
    ...(layoutProps.w != null &&
      layoutProps.isMax === undefined &&
      groupProps?.isMax === undefined && { isMax: false }),
  };

  return (
    <FieldShell
      label={label}
      hint={hint}
      name={name}
      error={error}
      validate={validate}
      validationMode={validationMode}
      actions={actions}
      size={size}
      groupProps={resolvedGroupProps}
    >
      {/* The box (border, background, focus ring) wraps the bare <input>, so slots sit inside it. Its shape never
          changes, so a slot appearing while typing doesn't remount the <input> and take its focus. */}
      <div
        className={jo(["vui input input-box", `input-${kind}`, base.className])}
        style={base.style}
        role="presentation"
        onMouseDown={(e) => {
          // A press on the box's padding focuses the field, as it would if the box were the <input>.
          if (e.target !== e.currentTarget) return;
          e.preventDefault();
          e.currentTarget.querySelector("input")?.focus();
        }}
      >
        {leftSlot}
        <Field.Control
          ref={ref}
          type={type}
          name={name}
          {...(state
            ? { value: state[0] ?? "", onChange: (e) => state[1](e.target.value) }
            : { defaultValue })}
          className={jo(["base-input", isMono && "is-mono", className])}
          style={style}
          aria-label={ariaLabel}
          {...domProps}
        />
        {rightSlot}
      </div>
    </FieldShell>
  );
};
