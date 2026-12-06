"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import { useId } from "react";
import type { RadioGroupProps } from "../types";
import { jo } from "../utils/jo";
import { splitBaseProps } from "./Base";
import { Group } from "./Group";
import { LabeledGroup } from "./LabeledGroup";
import { SelectableRow } from "./SelectableRow";
import { VGroup } from "./VGroup";

export const RadioGroup = ({
  idPrefix: idPrefixProp,
  options,
  label,
  hint,
  state,
  name,
  disabled,
  required,
  size = "sm",
  className,
  ariaLabel,
  highlightSelected,
  cardProps,
  isStatic = false,
  ...props
}: RadioGroupProps) => {
  const [value, setValue] = state;
  // `gap` spaces the options; the other box props go on the outermost element.
  const [{ gap = "none", ...baseProps }, rest] = splitBaseProps(props);
  const generatedId = useId();
  const idPrefix = idPrefixProp ?? generatedId;
  const isLabeled = !!(label || hint);

  const group = (
    <BaseRadioGroup
      value={value}
      onValueChange={(v) => setValue(v as string)}
      name={name}
      disabled={disabled}
      required={required}
      className={jo(["vui radio-group", className])}
      render={<VGroup gap={gap} {...(isLabeled ? {} : baseProps)} />}
      aria-label={ariaLabel}
      aria-labelledby={label ? `${idPrefix}-label` : undefined}
      aria-describedby={hint ? `${idPrefix}-hint` : undefined}
      {...rest}
    >
      {options.map((option, i) => {
        const optDisabled = disabled || option.disabled;
        const optionId = idPrefix + i;
        // In static mode the control's <label> wraps only the control, so the visible label is
        // associated via aria-labelledby instead of label-by-containment.
        const labelId = `${optionId}-label`;
        const labelledBy = isStatic ? labelId : undefined;
        const control = (
          <Radio.Root
            id={optionId}
            value={option.value}
            disabled={optDisabled}
            className="vui radio"
            style={{ width: `var(--size-${size})`, height: `var(--size-${size})` }}
            aria-labelledby={labelledBy}
          >
            <Radio.Indicator className="vui radio-indicator animation-slide-up-down" />
          </Radio.Root>
        );
        return (
          <SelectableRow
            key={option.value}
            htmlFor={optionId}
            size={size}
            disabled={optDisabled}
            highlightSelected={highlightSelected}
            isSelected={option.value === value}
            cardProps={cardProps}
            isStatic={isStatic}
          >
            {isStatic ? (
              <label htmlFor={optionId}>
                <Group pad={cardProps?.align === "center" ? "none" : "xs"}>{control}</Group>
              </label>
            ) : (
              control
            )}
            <span id={isStatic ? labelId : undefined} className="selectable-row-text">
              {option.label}
            </span>
          </SelectableRow>
        );
      })}
    </BaseRadioGroup>
  );

  return isLabeled ? (
    <LabeledGroup id={idPrefix} label={label} hint={hint} size={size} baseProps={baseProps}>
      {group}
    </LabeledGroup>
  ) : (
    group
  );
};
