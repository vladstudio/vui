"use client";

import type { ChipProps } from "../types";
import { Button } from "./Button";
import { Card } from "./Card";
import { Group } from "./Group";
import { IconX } from "./Icon";
import { Text } from "./Text";

export const Chip = ({
  text,
  size = "sm",
  disabled = false,
  isInline = true,
  onRemove,
}: ChipProps) => {
  return (
    <Card kind="bordered" size={size} pad="xs" gap="xs" align="center" noShrink>
      <Button
        kind="ghost"
        size="xs"
        pad="none"
        ariaLabel={text ? `Remove ${text}` : "Remove"}
        disabled={disabled}
        onClick={onRemove}
      >
        <IconX size="xs" />
      </Button>
      {!isInline && <Group isMax />}
      <Text size={size}>{text}</Text>
      &nbsp;
    </Card>
  );
};
