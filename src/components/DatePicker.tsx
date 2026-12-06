"use client";

import { format, parseISO } from "date-fns";
import { useCallback, useMemo, useState } from "react";
import type { DatePickerProps, InputProps } from "../types";
import { Calendar } from "./Calendar";
import { Input } from "./Input";
import { Popover } from "./Popover";

const formatDisplayDate = (value: string | null): string => {
  if (!value) return "";
  const parsed = parseISO(value);
  return Number.isNaN(parsed.getTime()) ? "" : format(parsed, "MMM d, yyyy");
};

const noop = () => {};

export const DatePicker = ({
  ref,
  state,
  disableBefore,
  disableAfter,
  size = "sm",
  label,
  hint,
  disabled = false,
  placeholder = "Select date",
  onSelectDate,
  toggleOnFocus = true,
  ariaLabel,
  name,
  id,
  ...baseProps
}: DatePickerProps) => {
  const [selectedDate, setSelectedDate] = state;
  const [isOpen, setIsOpen] = useState(false);
  if (disabled && isOpen) setIsOpen(false);

  const handleFocus = useCallback(() => {
    if (!disabled && toggleOnFocus) setIsOpen(true);
  }, [disabled, toggleOnFocus]);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open || !disabled) setIsOpen(open);
    },
    [disabled],
  );

  const handleClick = useCallback((e: React.MouseEvent) => {
    // Stop click from bubbling to Popover.Trigger wrapper, which would toggle the popover
    // (focus already opened it; bubble would immediately close it).
    e.stopPropagation();
  }, []);

  const handleDateSelect = useCallback(
    (d: string) => {
      setSelectedDate(d);
      setIsOpen(false);
      onSelectDate?.(d);
    },
    [setSelectedDate, onSelectDate],
  );

  const displayValue = useMemo(() => formatDisplayDate(selectedDate), [selectedDate]);

  return (
    <Popover
      state={[isOpen, handleOpenChange]}
      align="start"
      nativeButton={false}
      trigger={
        // Inline-block wrapper: base-ui Popover.Trigger anchors to this element and the
        // positioner gets min-width: var(--anchor-width). Inline-block shrinks the anchor
        // to the input's intrinsic width so the popover doesn't stretch to the page.
        <div className="vui-datepicker-trigger">
          <Input
            ref={ref}
            state={[displayValue, noop]}
            label={label}
            hint={hint}
            size={size}
            disabled={disabled}
            placeholder={placeholder}
            name={name}
            id={id}
            ariaLabel={ariaLabel}
            readOnly
            onFocus={handleFocus}
            onClick={handleClick}
            // Base style props (pad/gap/w/show/...) restyle the trigger field;
            // an explicit `w` replaces this default.
            w={8}
            {...(baseProps as Partial<InputProps>)}
          />
        </div>
      }
      cardProps={{ pad: "sm", className: "vui-datepicker-popup" }}
    >
      <Calendar
        selectedDate={selectedDate}
        onSelectDate={handleDateSelect}
        disableBefore={disableBefore}
        disableAfter={disableAfter}
        size={size}
      />
    </Popover>
  );
};
