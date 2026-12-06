"use client";

import { arrayMove, List } from "react-movable";
import type { MovableProps } from "../types";
import { jo } from "../utils/jo";
import { Button } from "./Button";
import { Card } from "./Card";
import { Group } from "./Group";
import { IconGripDotsVertical } from "./Icon";
import { VGroup } from "./VGroup";

/** Text editors react-movable's own interactive-element check misses, whose keys must edit text, not move the item. */
const TEXT_EDITOR =
  '[contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"]';

export const Movable = <T,>({
  state,
  disabled = false,
  grip = "left",
  gap = "sm",
  pad = "xs",
  size = "sm",
  itemContent,
  itemNestedContent,
  itemKind,
  itemClassName,
  onChange,
  className,
}: MovableProps<T>) => {
  const [items, setItems] = state;

  if (!items.length) return null;

  return (
    <List
      transitionDuration={100}
      lockVertically
      disabled={disabled}
      values={items}
      onChange={({ oldIndex, newIndex }) => {
        // react-movable's keyboard reordering ignores `disabled`.
        if (disabled) return;
        const newItems = arrayMove(items, oldIndex, newIndex);
        setItems(newItems);
        onChange?.(newItems);
      }}
      renderList={({ children, props: listProps }) => (
        <VGroup gap={gap} className={className} {...listProps}>
          {children}
        </VGroup>
      )}
      renderItem={({ value: item, index, isDragged, isSelected, props: itemProps }) => {
        const { key, onKeyDown, ...otherProps } = itemProps;
        const isElevated = isDragged || isSelected;
        const idx = index ?? 0;
        const nestedContent = itemNestedContent?.(item, idx);
        const gripButton = (
          <Group showOnBoundaryHover>
            <Button
              kind="ghost"
              size="xs"
              pad="none"
              className="movable-grip"
              data-movable-handle
              disabled={disabled}
            >
              <IconGripDotsVertical size="xs" />
            </Button>
          </Group>
        );

        return (
          // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- react-movable injects ARIA/keyboard drag props via otherProps
          <div
            key={key}
            className={jo([isElevated && "movable-elevated", isDragged && "movable-dragged"])}
            {...otherProps}
            onKeyDown={(event) => {
              if (disabled || (event.target as Element).closest(TEXT_EDITOR)) return;
              onKeyDown?.(event);
            }}
          >
            <Card
              gap="xs"
              pad={pad}
              kind={isElevated ? "elevated" : (itemKind?.(item, idx) ?? "default")}
              size={size}
              isHoverBoundary
              className={jo(["movable-item", itemClassName?.(item, idx)])}
            >
              {grip === "left" && gripButton}
              <Group isMax>{itemContent(item, idx)}</Group>
              {grip === "right" && gripButton}
            </Card>
            {nestedContent && (
              <VGroup gap="xs" pad="xs" className="movable-nested">
                {nestedContent}
              </VGroup>
            )}
          </div>
        );
      }}
    />
  );
};
