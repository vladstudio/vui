"use client";

import type { InputActionsProps } from "../types";
import { Button } from "./Button";
import { Group } from "./Group";

export const InputActions = ({ actions, size }: InputActionsProps) => {
  if (Object.keys(actions).length === 0) return null;

  return (
    <Group gap="md" noShrink>
      {Object.entries(actions).map(([actionLabel, actionHandler]) => (
        <Button key={actionLabel} size={size} kind="link" type="button" onClick={actionHandler}>
          {actionLabel}
        </Button>
      ))}
    </Group>
  );
};
