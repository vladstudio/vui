"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { Select as BaseSelect } from "@base-ui/react/select";
import { type ReactNode, useMemo, useState } from "react";
import type { SelectOption, SelectOptionGroup, SelectProps } from "../types";
import { jo } from "../utils/jo";
import { stopPopupClick } from "../utils/popupClick";
import { Button } from "./Button";
import { FieldShell } from "./FieldShell";
import { Group } from "./Group";
import { IconCheck, IconChevronDown, IconChevronUp } from "./Icon";
import { ScrollArea } from "./ScrollArea";
import { Text } from "./Text";
import { Truncate } from "./Truncate";
import { VCard } from "./VCard";
import { VGroup } from "./VGroup";

const isSelectGroup = (entry: SelectOption | SelectOptionGroup): entry is SelectOptionGroup =>
  "options" in entry;

// Let the portal control when we build the list, so it stays mounted through the closing animation.
function SelectList({
  options,
  renderItem,
}: {
  options: SelectProps["options"];
  renderItem: (option: SelectOption) => ReactNode;
}) {
  return options.map((entry, idx) =>
    isSelectGroup(entry) ? (
      <BaseSelect.Group key={idx}>
        <BaseSelect.GroupLabel
          render={<Group pad={["xs", "sm"]} align="center" justify="between" />}
        >
          <Text size="xs" kind="muted">
            {entry.label}
          </Text>
        </BaseSelect.GroupLabel>
        {entry.options.map(renderItem)}
      </BaseSelect.Group>
    ) : (
      renderItem(entry)
    ),
  );
}

export const Select = ({
  options,
  state,
  placeholder = "Select an option",
  disabled = false,
  multiple = false,
  filterable = false,
  size = "sm",
  label,
  hint,
  name,
  error,
  ariaLabel,
  buttonProps = {},
  ...triggerProps
}: SelectProps) => {
  const [value, setValue] = state;
  const [isOpen, setIsOpen] = useState(false);
  // A filterable select is a base-ui Combobox with its input in the popup; their parts render alike.
  const Parts = filterable ? BaseCombobox : BaseSelect;
  const hasGroups = options.some(isSelectGroup);
  const flatOptions = useMemo(
    () => options.flatMap((entry) => (isSelectGroup(entry) ? entry.options : [entry])),
    [options],
  );
  // The combobox resolves every value while filtering and rendering. A plain select only looks up its trigger label.
  const optionsByValue = useMemo(() => {
    if (!filterable) return null;
    const index = new Map<string | null, SelectOption>();
    for (const option of flatOptions) {
      if (!index.has(option.value)) index.set(option.value, option);
    }
    return index;
  }, [filterable, flatOptions]);
  const getOption = (val: string | null) =>
    optionsByValue ? optionsByValue.get(val) : flatOptions.find((opt) => opt.value === val);
  const getLabel = (val: string | null) => getOption(val)?.label || val;

  const handleValueChange = (newValue: string | string[] | null) => {
    if (multiple) {
      (setValue as (v: string[]) => void)((newValue as string[]) ?? []);
    } else {
      (setValue as (v: string | null) => void)(newValue as string | null);
    }
  };

  const { className, style, align = "center", ...baseTriggerProps } = triggerProps;
  const {
    kind = "default",
    isSelected = false,
    className: buttonClassName,
    style: buttonStyle,
    ...restButtonProps
  } = buttonProps;

  const renderSelectedValue = (currentValue: string | string[] | null) => {
    if (multiple && Array.isArray(currentValue)) {
      if (currentValue.length === 0) return placeholder;
      if (currentValue.length === 1) return getLabel(currentValue[0] ?? null);
      return `${getLabel(currentValue[0] ?? null)} (+${currentValue.length - 1} more)`;
    }
    return currentValue ? getLabel(currentValue as string) : placeholder;
  };

  const renderItem = (option: SelectOption) => (
    <Parts.Item
      key={option.value}
      value={option.value}
      disabled={"disabled" in option && option.disabled}
      nativeButton
      render={
        <Button kind="ghost" justify="between" className="vui-select-item" size={size} w="full">
          <Truncate>
            {Parts === BaseSelect ? (
              <BaseSelect.ItemText render={<span />}>{option.label}</BaseSelect.ItemText>
            ) : (
              option.label
            )}
          </Truncate>
          <Group isMax />
          <Parts.ItemIndicator>
            <IconCheck size="xs" />
          </Parts.ItemIndicator>
        </Button>
      }
    />
  );

  const renderOptionByValue = (val: string) => {
    const option = getOption(val);
    return option ? renderItem(option) : null;
  };

  const renderComboboxList = () => {
    if (hasGroups) {
      return (
        <BaseCombobox.List>
          {(group: { value: string; label?: ReactNode; items: (string | null)[] }) => (
            <BaseCombobox.Group key={group.value} items={group.items}>
              {group.label != null && (
                <BaseCombobox.GroupLabel
                  render={<Group pad={["xs", "sm"]} align="center" justify="between" />}
                >
                  <Text size="xs" kind="muted">
                    {group.label}
                  </Text>
                </BaseCombobox.GroupLabel>
              )}
              <BaseCombobox.Collection>{renderOptionByValue}</BaseCombobox.Collection>
            </BaseCombobox.Group>
          )}
        </BaseCombobox.List>
      );
    }

    return <BaseCombobox.List>{renderOptionByValue}</BaseCombobox.List>;
  };

  const renderSelectContent = () => (
    <>
      <Parts.Trigger
        nativeButton
        render={
          <Button
            size={size}
            align={align}
            ariaLabel={label ? undefined : ariaLabel}
            {...baseTriggerProps}
            {...restButtonProps}
            kind={kind}
            isSelected={isSelected}
            className={jo(["vui-select-trigger", className, buttonClassName])}
            style={style || buttonStyle ? { ...style, ...buttonStyle } : undefined}
          >
            <Parts.Value>
              {(currentValue: string | string[] | null) => (
                <Truncate>{renderSelectedValue(currentValue)}</Truncate>
              )}
            </Parts.Value>
            <Group isMax />
            <Parts.Icon>
              <Group noShrink>
                {isOpen ? <IconChevronUp size="xs" /> : <IconChevronDown size="xs" />}
              </Group>
            </Parts.Icon>
          </Button>
        }
      />

      <Parts.Portal>
        <Parts.Positioner
          {...(Parts === BaseSelect && { alignItemWithTrigger: false })}
          align="start"
          side="bottom"
          sideOffset={4}
          className="vui-popup-positioner"
        >
          <Parts.Popup
            onClick={stopPopupClick}
            render={<VCard kind="elevated" className="vui-popup animation-slide-up-down" />}
          >
            {Parts === BaseCombobox && (
              <Group pad="sm">
                <BaseCombobox.Input
                  placeholder="Filter"
                  className="vui input input-secondary size-xs pad-xs"
                />
              </Group>
            )}
            <ScrollArea>
              <VGroup gap="none" pad="sm" size={size}>
                {Parts === BaseCombobox ? (
                  renderComboboxList()
                ) : (
                  <SelectList options={options} renderItem={renderItem} />
                )}
              </VGroup>
            </ScrollArea>
          </Parts.Popup>
        </Parts.Positioner>
      </Parts.Portal>
    </>
  );

  const field = (control: ReactNode) =>
    label || hint || error || name ? (
      <FieldShell
        label={label}
        hint={hint}
        name={name}
        error={error}
        size={size}
        groupProps={{ isMax: baseTriggerProps.isMax ?? false }}
      >
        {control}
      </FieldShell>
    ) : (
      control
    );

  if (Parts === BaseCombobox) {
    const comboboxItems = hasGroups
      ? options.map((entry, idx) =>
          isSelectGroup(entry)
            ? { value: String(idx), label: entry.label, items: entry.options.map((o) => o.value) }
            : { value: String(idx), items: [entry.value] },
        )
      : flatOptions.map((option) => option.value);

    const comboboxShared = {
      // As in a filterable Menu: typing highlights the first match, so Enter picks it.
      autoHighlight: true,
      items: comboboxItems,
      itemToStringLabel: (val: string) => {
        const optLabel = getLabel(val);
        return typeof optLabel === "string" ? optLabel : val;
      },
      onValueChange: handleValueChange,
      onOpenChange: setIsOpen,
      disabled,
    };
    return field(
      multiple ? (
        <BaseCombobox.Root<string, true> {...comboboxShared} value={value as string[]} multiple>
          {renderSelectContent()}
        </BaseCombobox.Root>
      ) : (
        <BaseCombobox.Root<string> {...comboboxShared} value={value as string | null}>
          {renderSelectContent()}
        </BaseCombobox.Root>
      ),
    );
  }

  if (multiple) {
    return field(
      <BaseSelect.Root<string, true>
        value={value as string[]}
        onValueChange={handleValueChange}
        onOpenChange={setIsOpen}
        disabled={disabled}
        multiple
      >
        {renderSelectContent()}
      </BaseSelect.Root>,
    );
  }

  return field(
    <BaseSelect.Root<string | null, false>
      value={value as string | null}
      onValueChange={handleValueChange}
      onOpenChange={setIsOpen}
      disabled={disabled}
    >
      {renderSelectContent()}
    </BaseSelect.Root>,
  );
};
