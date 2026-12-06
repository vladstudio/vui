"use client";

import { Field } from "@base-ui/react/field";
import type { FieldShellProps } from "../types";
import { Group } from "./Group";
import { InputActions } from "./InputActions";
import { Text } from "./Text";
import { VGroup } from "./VGroup";

// Shared chrome for labeled form controls. base-ui Field auto-associates the
// label/description with the nested control (Field.Control or a field-aware
// base-ui input), so no manual htmlFor/id wiring is needed.
export const FieldShell = ({
  label,
  hint,
  name,
  error,
  validate,
  validationMode,
  validationDebounceTime,
  actions = {},
  size,
  groupProps,
  children,
}: FieldShellProps) => (
  <Field.Root
    name={name}
    validate={validate}
    validationMode={validationMode}
    validationDebounceTime={validationDebounceTime}
    invalid={Boolean(error) || undefined}
    render={<VGroup gap="xs" isMax size={size} {...groupProps} />}
  >
    {(label || Object.keys(actions).length > 0) && (
      <Group justify="between" size={size}>
        {label && <Field.Label>{label}</Field.Label>}
        <InputActions actions={actions} size={size} />
      </Group>
    )}
    {children}
    {hint && <Field.Description render={<Text size="xs" kind="muted" />}>{hint}</Field.Description>}
    {error ? (
      <Field.Error
        match={true}
        render={<Text size="xs" kind="danger" className="vui-field-error" />}
      >
        {error}
      </Field.Error>
    ) : (
      <Field.Error render={<Text size="xs" kind="danger" className="vui-field-error" />} />
    )}
  </Field.Root>
);
