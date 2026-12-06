"use client";

import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import type { NumberFieldProps } from "../types";
import { jo } from "../utils/jo";
import { derivedPadAxis } from "../utils/responsive";
import { getBaseProps, splitBaseProps } from "./Base";
import { FieldShell } from "./FieldShell";
import { IconGripDotsVertical, IconMinus, IconPlus } from "./Icon";

export const NumberField = ({
  ref,
  state,
  label,
  hint,
  placeholder,
  min,
  max,
  step = 1,
  disabled,
  scrub,
  kind = "default",
  name,
  ariaLabel,
  error,
  validate,
  validationMode,
  format,
  locale,
  smallStep,
  largeStep,
  snapOnStep,
  allowOutOfRange,
  onValueCommitted,
  className,
  groupProps,
  ...props
}: NumberFieldProps) => {
  const [value, setValue] = state;
  const [baseProps, { style }] = splitBaseProps(props);
  const { size, h, min_h, max_h, isPill, ...layoutProps } = baseProps;
  const base = getBaseProps({ size, pad: "none", h, min_h, max_h, isPill }, style);
  const input = getBaseProps({ size, pad: derivedPadAxis(size) });
  const resolvedGroupProps = { ...groupProps, ...layoutProps };

  return (
    <FieldShell
      label={label}
      hint={hint}
      name={name}
      error={error}
      validate={validate}
      validationMode={validationMode}
      groupProps={resolvedGroupProps}
    >
      <BaseNumberField.Root
        name={name}
        value={value}
        onValueChange={(newValue) => setValue(newValue)}
        onValueCommitted={onValueCommitted}
        min={min}
        max={max}
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        snapOnStep={snapOnStep}
        allowOutOfRange={allowOutOfRange}
        format={format}
        locale={locale}
        disabled={disabled}
        className={jo(["vui number-field", `number-field-${kind}`, base.className, className])}
        style={base.style}
      >
        <BaseNumberField.Group className="vui number-field-group">
          <BaseNumberField.Input
            ref={ref}
            className={jo(["vui number-field-input number-field-segment", input.className])}
            style={input.style}
            aria-label={ariaLabel}
            placeholder={placeholder}
          />
          <BaseNumberField.Decrement
            className={jo(["vui button number-field-segment", `button-${kind}`])}
          >
            <IconMinus size="sm" />
          </BaseNumberField.Decrement>
          <BaseNumberField.Increment
            className={jo(["vui button number-field-segment", `button-${kind}`])}
          >
            <IconPlus size="sm" />
          </BaseNumberField.Increment>
          {scrub && (
            <BaseNumberField.ScrubArea
              className={jo([
                "vui button number-field-segment",
                `button-${kind}`,
                "number-field-scrub-area",
              ])}
            >
              <IconGripDotsVertical size="sm" kind="muted" />
              <BaseNumberField.ScrubAreaCursor className="vui number-field-scrub-cursor" />
            </BaseNumberField.ScrubArea>
          )}
        </BaseNumberField.Group>
      </BaseNumberField.Root>
    </FieldShell>
  );
};
