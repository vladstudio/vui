"use client";

import { Meter as BaseMeter } from "@base-ui/react/meter";
import type { MeterProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";
import { Group } from "./Group";
import { Text } from "./Text";

export const Meter = ({
  value,
  min,
  max,
  label,
  format,
  locale,
  showValue = false,
  kind = "default",
  className,
  style,
  ...props
}: MeterProps) => {
  const [baseProps, domProps] = splitBaseProps(props);
  const base = getBaseProps(baseProps, style);

  return (
    <BaseMeter.Root
      value={value}
      min={min}
      max={max}
      format={format}
      locale={locale}
      className={jo(["vui", "vui-meter", `vui-meter-${kind}`, base.className, className])}
      style={base.style}
      {...domProps}
    >
      {(label || showValue) && (
        <Group justify="between" gap="xs" className="vui-meter-header">
          {label ? (
            <BaseMeter.Label render={<Text size="xs" kind="muted" />}>{label}</BaseMeter.Label>
          ) : (
            <span />
          )}
          {showValue && <BaseMeter.Value render={<Text size="xs" kind="muted" morph />} />}
        </Group>
      )}
      <BaseMeter.Track className="vui-meter-track">
        <BaseMeter.Indicator className="vui-meter-indicator" />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
};
