"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ScrollAreaProps } from "../types";
import { jo } from "../utils/jo";
import { splitBaseProps } from "./Base";
import { Button } from "./Button";
import { IconArrowSymbolDown } from "./Icon";
import { Line } from "./Line";
import { VGroup } from "./VGroup";

const STICK_THRESHOLD_PX = 32;
const SCROLL_DOWN_BUTTON_THRESHOLD_PX = 200;

export const ScrollArea = ({
  children,
  className = "",
  style,
  orientation = "vertical",
  enabled = true,
  stickToBottom = false,
  onNearBottom,
  nearBottomThreshold = 32,
  footer,
  footerPad = "md",
  fade = true,
  ...props
}: ScrollAreaProps) => {
  const [, rest] = splitBaseProps(props);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isAtBottomRef = useRef(true);
  // The content height the last scroll position was judged against; see handleViewportScroll.
  const settledHeightRef = useRef(0);
  const nearBottomFiredRef = useRef(false);
  const [showScrollDown, setShowScrollDown] = useState(false);

  useLayoutEffect(() => {
    if (!stickToBottom || !enabled) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = viewport.scrollHeight;
    settledHeightRef.current = viewport.scrollHeight;
  }, [stickToBottom, enabled]);

  useEffect(() => {
    if (!stickToBottom || !enabled) return;
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const ro = new ResizeObserver(() => {
      settledHeightRef.current = viewport.scrollHeight;
      if (isAtBottomRef.current) viewport.scrollTop = viewport.scrollHeight;
      else {
        const distance = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
        setShowScrollDown(distance > SCROLL_DOWN_BUTTON_THRESHOLD_PX);
      }
    });
    ro.observe(content);
    return () => ro.disconnect();
  }, [stickToBottom, enabled]);

  const handleViewportScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const distance = scrollHeight - scrollTop - clientHeight;
    // A scroll event runs before the resize observer, so content that grew since the last pin would read as the
    // user scrolling up and unpin the view. Judge against the height the observer last saw. A dispatched event comes
    // from code that resized the content itself to move the reader, so it's judged against the height now.
    const stickHeight =
      stickToBottom && e.nativeEvent.isTrusted ? settledHeightRef.current : scrollHeight;
    // The scroll that code made queues a trusted event of its own, which runs before the observer too. Settle the
    // height now so that event can't read the grown content against the old height and pin the view again.
    if (stickToBottom && !e.nativeEvent.isTrusted) settledHeightRef.current = scrollHeight;
    const stickNear = stickHeight - scrollTop - clientHeight < STICK_THRESHOLD_PX;
    isAtBottomRef.current = stickNear;
    if (stickToBottom) setShowScrollDown(!stickNear && distance > SCROLL_DOWN_BUTTON_THRESHOLD_PX);
    if (onNearBottom) {
      const near = distance < nearBottomThreshold;
      if (near) {
        if (!nearBottomFiredRef.current) {
          nearBottomFiredRef.current = true;
          onNearBottom();
        }
      } else {
        nearBottomFiredRef.current = false;
      }
    }
  };

  const scrollToBottom = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    isAtBottomRef.current = true;
    setShowScrollDown(false);
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  };

  // The footer renders as a sibling of the root, so the root stays exactly the viewport region: the
  // root flexes to the space above the footer, the viewport scrolls only the children, and the root's
  // scrollbar track never runs over the footer. `noShrink` keeps the footer whole when the host is
  // shorter than it.
  const footerBlock = footer && (
    <VGroup noShrink>
      <Line />
      <VGroup pad={footerPad}>{footer}</VGroup>
    </VGroup>
  );

  if (enabled === false)
    return (
      <>
        {children}
        {footerBlock}
      </>
    );
  const scrollSmOff = typeof enabled === "object" && enabled.sm === false ? "off" : undefined;
  const scrollMdOff = typeof enabled === "object" && enabled.md === false ? "off" : undefined;
  const showVertical = orientation === "vertical" || orientation === "both";
  const showHorizontal = orientation === "horizontal" || orientation === "both";

  // Base UI's Viewport hard-codes inline `overflow: scroll` on both axes; a
  // single-axis ScrollArea's inactive axis then scrolls silently (no scrollbar)
  // and traps wheel/touch. Force it `hidden` here — ScrollArea.css pairs it
  // with `overscroll-behavior: auto` so that axis chains to the nearest ancestor.
  // Lets a horizontal ScrollArea nested in a vertical one scroll X while vertical
  // wheel/touch bubbles up. `both` unchanged.
  const viewportStyle: React.CSSProperties =
    orientation === "horizontal"
      ? { overflowY: "hidden" }
      : orientation === "vertical"
        ? { overflowX: "hidden" }
        : {};

  return (
    <>
      <BaseScrollArea.Root
        className={jo(["scroll-area-root scroll-area-flex", className])}
        style={style}
        data-orientation={orientation}
        data-fade={fade || undefined}
        data-scroll-sm={scrollSmOff}
        data-scroll-md={scrollMdOff}
        {...rest}
      >
        <BaseScrollArea.Viewport
          ref={viewportRef}
          tabIndex={-1}
          onScroll={stickToBottom || onNearBottom ? handleViewportScroll : undefined}
          className="scroll-area-viewport"
          style={viewportStyle}
        >
          <BaseScrollArea.Content ref={contentRef} className="scroll-area-content">
            {children}
          </BaseScrollArea.Content>
        </BaseScrollArea.Viewport>

        {showVertical && (
          <BaseScrollArea.Scrollbar className="scroll-area-scrollbar" orientation="vertical">
            <BaseScrollArea.Thumb className="scroll-area-thumb" />
          </BaseScrollArea.Scrollbar>
        )}

        {showHorizontal && (
          <BaseScrollArea.Scrollbar className="scroll-area-scrollbar" orientation="horizontal">
            <BaseScrollArea.Thumb className="scroll-area-thumb" />
          </BaseScrollArea.Scrollbar>
        )}

        {orientation === "both" && <BaseScrollArea.Corner className="scroll-area-corner" />}

        {stickToBottom && showScrollDown && (
          <Button
            kind="bordered"
            size="xs"
            isPill
            className="scroll-area-stick-button"
            onClick={scrollToBottom}
            aria-label="Scroll to bottom"
          >
            <IconArrowSymbolDown size="xs" />
          </Button>
        )}
      </BaseScrollArea.Root>
      {footerBlock}
    </>
  );
};
