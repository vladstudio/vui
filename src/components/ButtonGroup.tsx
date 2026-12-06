"use client";

import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import { useId } from "react";
import type { AlignValue, ButtonGroupProps, JustifyValue } from "../types";
import { jo } from "../utils/jo";
import { Button } from "./Button";
import { Group } from "./Group";
import { LabeledGroup } from "./LabeledGroup";
import { Tooltip } from "./Tooltip";

export const ButtonGroup = <T extends string>({
  options,
  state,
  multiple = false,
  disabled = false,
  isVertical,
  buttonProps = {},
  className,
  gap,
  align,
  justify,
  isSegmented = false,
  tooltipSide,
  size,
  label,
  hint,
  ariaLabel,
  ...props
}: ButtonGroupProps<T>) => {
  const [value, setValue] = state;
  const id = useId();

  // base-ui always uses arrays internally
  const selected: string[] = Array.isArray(value) ? value : value ? [value] : [];
  const handleValueChange = (newValue: string[]) => {
    if (multiple) {
      (setValue as (v: string[]) => void)(newValue);
    } else if (newValue[0] != null) {
      // Single-select always keeps a value; clicking the active option is a no-op.
      (setValue as (v: T) => void)(newValue[0] as T);
    }
  };

  // Default button props
  const {
    kind = "bordered",
    size: buttonSize = size,
    pad,
    isPill,
    className: buttonClassName,
    ...restButtonProps
  } = buttonProps;

  const group = (
    <BaseToggleGroup
      value={selected}
      onValueChange={handleValueChange}
      multiple={multiple}
      disabled={disabled}
      orientation={isVertical ? "vertical" : "horizontal"}
      aria-label={ariaLabel}
      aria-labelledby={label ? `${id}-label` : undefined}
      aria-describedby={hint ? `${id}-hint` : undefined}
      render={
        <Group
          isVertical={isVertical}
          wrap={!isSegmented && !isVertical}
          className={jo(["vui-button-group", isSegmented && "segmented-buttons", className])}
          pad="none"
          gap={isSegmented ? "none" : (gap ?? "sm")}
          align={align as AlignValue}
          justify={justify as JustifyValue}
          size={size}
          {...props}
        />
      }
    >
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          disabled={disabled || option.disabled}
          render={(toggleProps) => (
            <Tooltip content={option.tooltip} side={tooltipSide}>
              <Button
                kind={kind}
                size={buttonSize}
                pad={pad}
                isPill={isPill}
                isSelected={selected.includes(option.value)}
                ariaLabel={option.ariaLabel}
                className={buttonClassName}
                {...toggleProps}
                {...restButtonProps}
              >
                {option.icon}
                {option.label}
              </Button>
            </Tooltip>
          )}
        />
      ))}
    </BaseToggleGroup>
  );

  return label || hint ? (
    <LabeledGroup id={id} label={label} hint={hint} size={size} baseProps={{ size }}>
      {group}
    </LabeledGroup>
  ) : (
    group
  );
};
