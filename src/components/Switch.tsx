"use client";

import { Switch as BaseSwitch } from "@base-ui/react/switch";
import type { SwitchProps } from "../types";
import { SelectableRow } from "./SelectableRow";

export const Switch = ({
  id,
  name,
  state,
  defaultChecked,
  value,
  children,
  disabled,
  required,
  readOnly,
  size = "sm",
  className,
  ariaLabel,
  highlightSelected,
  isSelected,
  cardProps,
  isStatic = false,
  ...baseProps
}: SwitchProps) => {
  const inputId = id ?? name;
  const externalChecked = state?.[0];
  const effectiveIsSelected = isSelected ?? !!externalChecked;
  // In static mode the control's <label> wraps only the control, so the visible text is associated
  // via aria-labelledby instead of label-by-containment.
  const labelId = inputId ? `${inputId}-label` : undefined;
  const labelledBy = isStatic && !ariaLabel && labelId ? labelId : undefined;

  const control = (
    <BaseSwitch.Root
      id={inputId}
      name={name}
      value={value}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
      {...(state ? { checked: externalChecked, onCheckedChange: state[1] } : { defaultChecked })}
      className="vui switch"
      style={{ fontSize: `var(--size-${size})` }}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
    >
      <BaseSwitch.Thumb className="vui switch-thumb" />
    </BaseSwitch.Root>
  );

  return (
    <SelectableRow
      htmlFor={inputId}
      size={size}
      baseProps={baseProps}
      disabled={disabled}
      highlightSelected={highlightSelected}
      isSelected={effectiveIsSelected}
      cardProps={cardProps}
      isStatic={isStatic}
      className={className}
    >
      {isStatic ? <label htmlFor={inputId}>{control}</label> : control}
      {children && (
        <span id={isStatic ? labelId : undefined} className="selectable-row-text">
          {children}
        </span>
      )}
    </SelectableRow>
  );
};
