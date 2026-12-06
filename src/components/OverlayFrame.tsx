"use client";

import type { ComponentType, ReactElement, ReactNode } from "react";
import type { BaseProps } from "../types";
import { Group } from "./Group";
import { Line } from "./Line";
import { ScrollArea } from "./ScrollArea";
import { VCard } from "./VCard";
import { VGroup } from "./VGroup";

type OverlayFrameProps = {
  close: ReactNode;
  /** The overlay's Base UI `Title` part, which names the overlay after its header. */
  Title: ComponentType<{ render: ReactElement; children?: ReactNode }>;
  header?: ReactNode;
  footer?: ReactNode;
  gap?: BaseProps["gap"];
  contentClassName?: string;
  children?: ReactNode;
};

// Shared frame for overlay surfaces: a header row with a close button
// (only when a header is given), a scrollable body, and an optional footer.
export const OverlayFrame = ({
  close,
  Title,
  header,
  footer,
  gap,
  contentClassName,
  children,
}: OverlayFrameProps) => (
  <VCard kind="elevated" isMax align="stretch">
    {header && (
      <>
        <Group gap="xs" pad="lg" align="center" noShrink>
          <Title render={<Group isMax gap="sm" />}>{header}</Title>
          {close}
        </Group>
        <Line />
      </>
    )}
    <VGroup isMax min_h={0} className={contentClassName}>
      <ScrollArea>
        <VGroup pad="lg" gap={gap}>
          {children}
        </VGroup>
      </ScrollArea>
    </VGroup>
    {footer && (
      <>
        <Line />
        <Group justify="end" pad="lg" gap="xs" noShrink>
          {footer}
        </Group>
      </>
    )}
  </VCard>
);
