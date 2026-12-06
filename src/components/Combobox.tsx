"use client";

import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { BaseOption, ComboboxOptionGroup, ComboboxProps } from "../types";
import { jo } from "../utils/jo";
import { stopPopupClick } from "../utils/popupClick";
import { getBaseProps, splitBaseProps } from "./Base";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { FieldShell } from "./FieldShell";
import { Group } from "./Group";
import { IconCheck, IconMinus, IconX } from "./Icon";
import { ScrollArea } from "./ScrollArea";
import { Spinner } from "./Spinner";
import { Text } from "./Text";
import { Truncate } from "./Truncate";
import { VCard } from "./VCard";
import { VGroup } from "./VGroup";

export const createComboboxItems = BaseCombobox.createItems;
export const useComboboxFilteredItems = BaseCombobox.useFilteredItems;

const isOptionGroup = (
  entry: BaseOption | string | ComboboxOptionGroup,
): entry is ComboboxOptionGroup => typeof entry === "object" && entry !== null && "items" in entry;

type NormalizedGroup = { key: string; label?: ReactNode; items: BaseOption[] };

function prepareItems(items: ComboboxProps["items"]) {
  const labels = new Map<string, string>();
  const normalize = (item: BaseOption | string): BaseOption => {
    const option = typeof item === "string" ? { value: item, label: item } : item;
    const { value } = option;
    if (!labels.has(value)) labels.set(value, option.label);
    return option;
  };
  const { data, hasGroups } = items.every(
    (entry): entry is BaseOption | string => !isOptionGroup(entry),
  )
    ? { data: items.map(normalize), hasGroups: false }
    : {
        hasGroups: true,
        data: items.map((entry, index) =>
          isOptionGroup(entry)
            ? { key: String(index), label: entry.label, items: entry.items.map(normalize) }
            : { key: String(index), items: [normalize(entry)] },
        ),
      };

  // Selection tracks stable IDs across search results. Filters and renderers still receive the source options.
  const collection = BaseCombobox.createItems<BaseOption, string>(data, {
    getValue: (option) => option.value,
    getLabel: (option) => option.label,
  });
  return { collection, labels, hasGroups };
}

// An inline list moves its highlight with these keys; inside a menu, they must not move the menu's too.
const LIST_KEYS = new Set(["ArrowUp", "ArrowDown", "Home", "End", "Enter"]);

export const Combobox = ({
  kind,
  items,
  state,
  placeholder = "Select...",
  label,
  hint,
  name,
  error,
  disabled = false,
  multiple = false,
  groupProps,
  actions = {},
  noResultsMessage = "No results found",
  ariaLabel,
  isLoading,
  isClearable = false,
  autoFocus,
  autoHighlight = true,
  renderItem,
  onInputChange,
  filter,
  isInline = false,
  indeterminateValues = [],
  onCreate,
  createLabel = "Create",
  ...props
}: ComboboxProps) => {
  const [value, setValue] = state;
  const [baseProps] = splitBaseProps(props);
  const { size } = baseProps;
  // An inline field filters a list, as a filterable Menu's does.
  const fieldKind = kind ?? (isInline ? "secondary" : "default");
  // An inline combobox is a field and its list, so its box props size both; a popup one's size the field.
  const base = isInline ? getBaseProps({ size }) : getBaseProps(baseProps);
  // An inline list scrolls only when a height bounds it; unbounded, it leaves scrolling to its host.
  const isInlineBounded = isInline && (baseProps.h != null || baseProps.max_h != null);
  const [query, setQuery] = useState("");
  const highlightedRef = useRef<string | undefined>(undefined);
  const { collection, labels, hasGroups } = useMemo(() => prepareItems(items), [items]);

  const create = () => {
    const name = query.trim();
    if (!onCreate || !name) return;
    setQuery("");
    onCreate(name);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && onCreate && highlightedRef.current === undefined && query.trim()) {
      event.preventDefault();
      create();
    }
    if (isInline && LIST_KEYS.has(event.key)) event.stopPropagation();
  };

  const handleRemoveChip = (valueToRemove: string) => {
    if (multiple && Array.isArray(value)) {
      (setValue as (v: string[]) => void)(value.filter((v) => v !== valueToRemove));
    }
  };

  const showsCheckboxes = isInline && multiple;
  const checkboxSize = typeof size === "string" ? size : "sm";
  const checked = showsCheckboxes && Array.isArray(value) ? new Set(value) : null;
  const indeterminate = showsCheckboxes ? new Set(indeterminateValues) : null;

  const renderOptionItem = (item: BaseOption) => {
    const isIndeterminate = indeterminate?.has(item.value);
    const isChecked = !isIndeterminate && checked?.has(item.value);
    return (
      <BaseCombobox.Item
        key={item.value}
        value={item.value}
        disabled={item.disabled}
        nativeButton
        render={
          <Button
            kind="ghost"
            align="center"
            justify={showsCheckboxes ? "start" : "between"}
            className="vui-combobox-item"
            size={size}
            pad={size ?? "sm"}
            w="full"
          >
            {showsCheckboxes && (
              // The option carries the checked state (aria-selected); the box only shows it.
              <span
                aria-hidden
                className="vui checkbox"
                data-checked={isChecked || undefined}
                data-indeterminate={isIndeterminate || undefined}
                style={{
                  width: `var(--size-${checkboxSize})`,
                  height: `var(--size-${checkboxSize})`,
                }}
              >
                {isIndeterminate ? (
                  <IconMinus size={checkboxSize} strokeWidth={1.5} useCurrentColor />
                ) : (
                  isChecked && <IconCheck size={checkboxSize} strokeWidth={1.5} useCurrentColor />
                )}
              </span>
            )}
            {renderItem ? (
              renderItem(item)
            ) : (
              <>
                {item.icon}
                <Truncate>{item.label}</Truncate>
              </>
            )}
            {!showsCheckboxes && (
              <>
                <Group isMax />
                <BaseCombobox.ItemIndicator>
                  <IconCheck size="xs" />
                </BaseCombobox.ItemIndicator>
              </>
            )}
          </Button>
        }
      />
    );
  };

  const list = isLoading ? (
    <Group pad={size ?? "sm"} isCentered>
      <Spinner size="xs" />
    </Group>
  ) : (
    <>
      {hasGroups ? (
        <BaseCombobox.List>
          {(group: NormalizedGroup) => (
            <BaseCombobox.Group key={group.key} items={group.items}>
              {group.label != null && (
                <BaseCombobox.GroupLabel
                  render={<Group pad={["xs", "sm"]} align="center" justify="between" />}
                >
                  <Text size="xs" kind="muted">
                    {group.label}
                  </Text>
                </BaseCombobox.GroupLabel>
              )}
              <BaseCombobox.Collection>{renderOptionItem}</BaseCombobox.Collection>
            </BaseCombobox.Group>
          )}
        </BaseCombobox.List>
      ) : (
        <BaseCombobox.List>{renderOptionItem}</BaseCombobox.List>
      )}
      <BaseCombobox.Empty>
        {onCreate && query.trim() ? (
          <Button
            kind="ghost"
            justify="start"
            className="vui-combobox-item"
            size={size}
            pad={size ?? "sm"}
            w="full"
            onClick={create}
          >
            <Truncate>
              {createLabel} "{query.trim()}"
            </Truncate>
          </Button>
        ) : (
          <Text size="xs" kind="muted" {...getBaseProps({ pad: ["sm", "md"] })}>
            {noResultsMessage}
          </Text>
        )}
      </BaseCombobox.Empty>
    </>
  );

  const popup = (
    <BaseCombobox.Portal>
      <BaseCombobox.Positioner
        align="start"
        side="bottom"
        sideOffset={4}
        className="vui-combobox-positioner"
      >
        <BaseCombobox.Popup
          onClick={stopPopupClick}
          render={
            <VCard
              kind="elevated"
              className="vui-popup animation-slide-up-down"
              gap="none"
              pad="sm"
              size={size}
            />
          }
        >
          <ScrollArea>{list}</ScrollArea>
        </BaseCombobox.Popup>
      </BaseCombobox.Positioner>
    </BaseCombobox.Portal>
  );

  const hasSelection = multiple ? Array.isArray(value) && value.length > 0 : Boolean(value);

  // Shared field content. base-ui provides selection state via Root context,
  // so the same content renders identically under either single/multiple Root.
  const field = (
    <BaseCombobox.InputGroup
      render={
        <VGroup
          gap="xs"
          size={size}
          className={jo(["vui combobox input", `input-${fieldKind}`, base.className])}
          style={base.style}
        />
      }
    >
      {!isInline && multiple && Array.isArray(value) && value.length > 0 && (
        <Group wrap gap="xs">
          {value.map((v) => (
            <Chip
              key={v}
              text={labels.get(v) || v}
              size={size}
              disabled={disabled}
              onRemove={() => handleRemoveChip(v)}
            />
          ))}
        </Group>
      )}

      <Group align="center" gap="xs" isMax>
        <BaseCombobox.Input
          className="base-input"
          placeholder={placeholder}
          autoFocus={autoFocus}
          aria-label={!label ? ariaLabel || placeholder : undefined}
          onChange={onInputChange ? (e) => onInputChange(e.target.value) : undefined}
          onKeyDown={handleInputKeyDown}
        />
        {isClearable && !disabled && !isInline && hasSelection && (
          <BaseCombobox.Clear
            aria-label="Clear"
            render={
              <Button kind="ghost" size="xs" pad="none" ariaLabel="Clear">
                <IconX size="xs" />
              </Button>
            }
          />
        )}
      </Group>
    </BaseCombobox.InputGroup>
  );
  // A host that scrolls or clips the inline list would cut the field's focus ring at its edge, and a bounded
  // list that overflows would squeeze the field below its text.
  const content = (
    <>
      {isInline ? (
        <VGroup pad="xs" noShrink>
          {field}
        </VGroup>
      ) : (
        field
      )}

      {isInline ? isInlineBounded ? <ScrollArea>{list}</ScrollArea> : list : popup}
    </>
  );

  const sharedRootProps = {
    items: collection,
    itemToStringValue: (id: string) => labels.get(id) ?? id,
    filter,
    disabled,
    // The first match is highlighted as you type, so Enter picks it, as in a filterable Select or Menu.
    autoHighlight,
    onItemHighlighted: (id: string | undefined) => {
      highlightedRef.current = id;
    },
    // Inline, the field is only the query, so a pick leaves it as typed.
    ...(isInline
      ? {
          inline: true,
          open: true,
          inputValue: query,
          onInputValueChange: (
            next: string,
            details: { reason: string; isItemPress?: boolean },
          ) => {
            if (details.reason !== "item-press" && !details.isItemPress) setQuery(next);
          },
        }
      : { onInputValueChange: setQuery }),
  };

  return (
    <FieldShell
      label={label}
      hint={hint}
      name={name}
      error={error}
      actions={actions}
      size={size}
      groupProps={isInline ? { ...baseProps, ...groupProps } : groupProps}
    >
      {multiple ? (
        <BaseCombobox.Root<string, true, BaseOption>
          {...sharedRootProps}
          value={value as string[]}
          onValueChange={(next) => (setValue as (v: string[]) => void)(next ?? [])}
          multiple
        >
          {content}
        </BaseCombobox.Root>
      ) : (
        <BaseCombobox.Root<string, false, BaseOption>
          {...sharedRootProps}
          value={typeof value === "string" && value && labels.has(value) ? value : null}
          onValueChange={(next) => (setValue as (v: string) => void)(next ?? "")}
        >
          {content}
        </BaseCombobox.Root>
      )}
    </FieldShell>
  );
};
