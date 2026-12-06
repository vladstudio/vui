"use client";

import { CheckboxGroup as BaseCheckboxGroup } from "@base-ui/react/checkbox-group";
import { useId, useMemo, useRef } from "react";
import type { CheckboxGroupProps } from "../types";
import { splitBaseProps } from "./Base";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { nextAnchor, rangeIds } from "./CheckboxGroup.helpers";
import { Group } from "./Group";
import { LabeledGroup } from "./LabeledGroup";
import { VGroup } from "./VGroup";

// Re-export `rangeIds` as the single owner of the range-selection algorithm.
// `nextAnchor` stays internal — its add/remove anchor model is specific to CheckboxGroup's value[] state shape.
export { rangeIds };

export const CheckboxGroup = ({
  idPrefix: idPrefixProp,
  options,
  label,
  hint,
  ariaLabel,
  state,
  name,
  disabled = false,
  allValues,
  children,
  className,
  size = "sm",
  allowEmpty = true,
  showSelectButton = false,
  showOnlyButton = false,
  indeterminateValues = [],
  showCheckedFirst = false,
  highlightSelected,
  cardProps,
  isStatic = false,
  ...props
}: CheckboxGroupProps) => {
  const [value, setValue] = state;
  // `gap` spaces the options; the other box props go on the outermost element.
  const [{ gap = "xs", ...baseProps }, rest] = splitBaseProps(props);
  const generatedId = useId();
  const idPrefix = idPrefixProp ?? generatedId;
  const isLabeled = !!(label || hint);
  const anchorRef = useRef<string | null>(null);

  // Checked-first order when showCheckedFirst. Shift-click ranges use this order so
  // selection matches what's visible. Memoized to avoid re-sorting per render.
  const visibleOptions = useMemo(
    () =>
      showCheckedFirst
        ? [...options].sort((a, b) => {
            const aChecked = value.includes(a.value);
            const bChecked = value.includes(b.value);
            if (aChecked && !bChecked) return -1;
            if (!aChecked && bChecked) return 1;
            return 0;
          })
        : options,
    [options, showCheckedFirst, value],
  );
  const visibleOptionValues = useMemo(
    () => visibleOptions.map((option) => option.value),
    [visibleOptions],
  );
  // Disabled options are not selectable: they are excluded from the shift-range result and
  // from Select All / Select None, so they can never be written into state. Order = source order.
  const selectableValueList = useMemo(
    () => options.filter((option) => !option.disabled).map((option) => option.value),
    [options],
  );
  const selectableValues = useMemo(() => new Set(selectableValueList), [selectableValueList]);

  const handleValueChange = (newValue: string[], eventDetails: { event: Event }) => {
    const added = newValue.filter((v) => !value.includes(v));
    const removed = value.filter((v) => !newValue.includes(v));
    const clicked = added[0] ?? removed[0];
    if (clicked === undefined) {
      setValue(newValue);
      return;
    }
    if ((eventDetails.event as MouseEvent).shiftKey) {
      // Replace selection with the range from anchor to clicked (either direction); anchor stays fixed.
      setValue(rangeIds(clicked, visibleOptionValues, anchorRef.current, selectableValues));
      return;
    }
    if (!allowEmpty && newValue.length === 0) return;
    setValue(newValue);
    anchorRef.current = nextAnchor(anchorRef.current, clicked, added.length === 1);
  };

  const isAllSelected =
    selectableValueList.length > 0 &&
    selectableValueList.every((optionValue) => value.includes(optionValue));

  // Without allowEmpty, "Select none" can't empty the group, so "Select all" stays, disabled once it has nothing to do.
  const canSelectNone = isAllSelected && allowEmpty;
  const toggleSelectAll = () => {
    if (canSelectNone) {
      setValue([]);
      anchorRef.current = null;
    } else {
      setValue(selectableValueList);
      anchorRef.current = selectableValueList.at(-1) ?? null;
    }
  };

  const checkboxes = (
    <BaseCheckboxGroup
      value={value}
      onValueChange={handleValueChange}
      allValues={allValues}
      disabled={disabled}
      className={className}
      onMouseDown={(e) => {
        if (e.shiftKey) e.preventDefault(); // stop native text-selection extension on shift-click
      }}
      render={<VGroup gap={gap} {...(isLabeled || showSelectButton ? {} : baseProps)} />}
      aria-label={ariaLabel}
      aria-labelledby={label ? `${idPrefix}-label` : undefined}
      aria-describedby={hint ? `${idPrefix}-hint` : undefined}
      {...rest}
    >
      {children ||
        visibleOptions.map((option, i) => (
          <Group key={option.value} align="center" gap="sm" isHoverBoundary={showOnlyButton}>
            <Checkbox
              id={idPrefix + i}
              name={name}
              disabled={disabled || option.disabled}
              size={size}
              value={option.value}
              indeterminate={indeterminateValues.includes(option.value)}
              highlightSelected={highlightSelected}
              isSelected={value.includes(option.value)}
              cardProps={cardProps}
              isStatic={isStatic}
            >
              {option.label}
            </Checkbox>
            {showOnlyButton && (
              <Button
                kind="link"
                size="xs"
                disabled={disabled || option.disabled}
                className="show-on-boundary-hover"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setValue([option.value]);
                  anchorRef.current = option.value;
                }}
              >
                only
              </Button>
            )}
          </Group>
        ))}
    </BaseCheckboxGroup>
  );

  const withSelectButton = showSelectButton ? (
    <VGroup gap="xs" {...(isLabeled ? {} : baseProps)}>
      <Button
        kind="link"
        onClick={toggleSelectAll}
        disabled={disabled || (isAllSelected && !allowEmpty)}
        size={size}
      >
        {canSelectNone ? "Select none" : "Select all"}
      </Button>
      {checkboxes}
    </VGroup>
  ) : (
    checkboxes
  );

  return isLabeled ? (
    <LabeledGroup id={idPrefix} label={label} hint={hint} size={size} baseProps={baseProps}>
      {withSelectButton}
    </LabeledGroup>
  ) : (
    withSelectButton
  );
};
