"use client";

import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import type { CheckboxProps } from "../types";
import { Group } from "./Group";
import { IconCheck, IconMinus } from "./Icon";
import { SelectableRow } from "./SelectableRow";

export const Checkbox = ({
  id,
  name,
  state,
  defaultChecked,
  value,
  children,
  disabled,
  required,
  readOnly,
  indeterminate,
  size = "sm",
  className,
  ariaLabel,
  highlightSelected,
  isSelected,
  cardProps,
  isStatic = false,
  ...baseProps
}: CheckboxProps) => {
  const inputId = id ?? name;
  const externalChecked = state?.[0];
  const effectiveIsSelected = isSelected ?? !!externalChecked;
  // In static mode the control's <label> wraps only the control, so the visible text is associated
  // via aria-labelledby instead of label-by-containment.
  const labelId = inputId ? `${inputId}-label` : undefined;
  const labelledBy = isStatic && !ariaLabel && labelId ? labelId : undefined;

  const control = (
    <BaseCheckbox.Root
      id={inputId}
      name={name}
      value={value}
      disabled={disabled}
      required={required}
      readOnly={readOnly}
      indeterminate={indeterminate}
      {...(state ? { checked: externalChecked, onCheckedChange: state[1] } : { defaultChecked })}
      className="vui checkbox"
      style={{ width: `var(--size-${size})`, height: `var(--size-${size})` }}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
    >
      <BaseCheckbox.Indicator keepMounted={indeterminate} className="vui checkbox-indicator">
        {indeterminate ? (
          <IconMinus size={size} strokeWidth={1.5} useCurrentColor />
        ) : (
          <IconCheck size={size} strokeWidth={1.5} useCurrentColor />
        )}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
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
      {isStatic ? (
        <label htmlFor={inputId}>
          <Group pad={cardProps?.align === "center" ? "none" : "xs"}>{control}</Group>
        </label>
      ) : (
        control
      )}
      {children && (
        <span id={isStatic ? labelId : undefined} className="selectable-row-text">
          {children}
        </span>
      )}
    </SelectableRow>
  );
};
