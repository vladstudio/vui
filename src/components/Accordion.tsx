"use client";

import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Fragment } from "react";
import type { AccordionProps } from "../types";
import { jo } from "../utils/jo";
import { splitBaseProps } from "./Base";
import { Button } from "./Button";
import { Group } from "./Group";
import { IconChevronDown, IconChevronUp } from "./Icon";
import { Line } from "./Line";
import { Text } from "./Text";
import { VCard } from "./VCard";
import { VGroup } from "./VGroup";

export const Accordion = ({
  items,
  state,
  multiple = false,
  disabled = false,
  cardProps,
  expandedCardProps,
  panelProps,
  showLine = false,
  showCaret = true,
  hiddenUntilFound,
  keepMounted,
  className,
  ...props
}: AccordionProps) => {
  const [{ size, ...groupBaseProps }, otherProps] = splitBaseProps(props);
  const defaultCardProps = { gap: "xs" as const, pad: "xs" as const };
  const defaultPanelProps = { gap: "xs" as const, pad: "xs" as const };
  const mergedCardProps = { ...defaultCardProps, ...cardProps };
  const mergedExpandedCardProps = { ...defaultCardProps, ...expandedCardProps };
  const mergedPanelProps = { ...defaultPanelProps, ...panelProps };
  const [value, setValue] = state;

  // base-ui always uses arrays internally
  const normalizedValue = Array.isArray(value) ? value : value ? [value] : [];
  const handleChange = (newValue: string[]) => {
    if (multiple) {
      (setValue as (v: string[]) => void)(newValue);
    } else {
      const single = newValue[0] ?? "";
      (setValue as (v: string) => void)(single);
    }
  };

  return (
    <BaseAccordion.Root
      value={normalizedValue}
      onValueChange={handleChange}
      multiple={multiple}
      disabled={disabled}
      className={jo(["vui-accordion", className])}
      {...otherProps}
    >
      <VGroup gap="xs" {...groupBaseProps}>
        {items.map((item, i) => {
          const isOpen = normalizedValue.includes(item.value);
          const prev = i > 0 ? items[i - 1] : undefined;
          const prevOpen = Boolean(prev && normalizedValue.includes(prev.value));
          const needsLine = showLine && i > 0 && !isOpen && !prevOpen;
          return (
            <Fragment key={item.value}>
              <Line invisible={!needsLine} />
              <VCard size={size} {...mergedCardProps} {...(isOpen ? mergedExpandedCardProps : {})}>
                <BaseAccordion.Item
                  value={item.value}
                  disabled={item.disabled}
                  className="vui-accordion-item"
                >
                  <BaseAccordion.Header className="vui-accordion-header">
                    <BaseAccordion.Trigger
                      nativeButton
                      render={
                        <Button
                          kind="ghost"
                          justify="between"
                          className="vui-accordion-trigger"
                          size={size}
                          isMax
                        >
                          <Text size={size}>{item.label}</Text>
                          <Group isMax />
                          {showCaret ? (
                            isOpen ? (
                              <IconChevronUp size="xs" />
                            ) : (
                              <IconChevronDown size="xs" />
                            )
                          ) : null}
                        </Button>
                      }
                    />
                  </BaseAccordion.Header>
                  <BaseAccordion.Panel
                    hiddenUntilFound={hiddenUntilFound}
                    keepMounted={keepMounted}
                    className="vui-accordion-panel"
                  >
                    <VGroup {...mergedPanelProps}>{item.content}</VGroup>
                  </BaseAccordion.Panel>
                </BaseAccordion.Item>
              </VCard>
            </Fragment>
          );
        })}
      </VGroup>
    </BaseAccordion.Root>
  );
};
