"use client";

import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import {
  type CSSProperties,
  type RefObject,
  type UIEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ScrollAreaProps } from "../types";
import { jo } from "../utils/jo";
import { splitBaseProps } from "./Base";
import { Button } from "./Button";
import { IconArrowSymbolDown, IconArrowSymbolRight } from "./Icon";
import { Line } from "./Line";
import { VGroup } from "./VGroup";

const STICK_THRESHOLD_PX = 32;
const STICK_BUTTON_THRESHOLD_PX = 200;

const STICK_AXIS = {
  bottom: {
    pos: "scrollTop",
    size: "scrollHeight",
    client: "clientHeight",
    scrollKey: "top",
    className: "scroll-area-stick-button",
    label: "Scroll to bottom",
    Icon: IconArrowSymbolDown,
  },
  right: {
    pos: "scrollLeft",
    size: "scrollWidth",
    client: "clientWidth",
    scrollKey: "left",
    className: "scroll-area-stick-button scroll-area-stick-button-right",
    label: "Scroll to right",
    Icon: IconArrowSymbolRight,
  },
} as const;

type StickAxis = keyof typeof STICK_AXIS;

const StickToEnd = ({
  axis,
  viewportRef,
  contentRef,
}: {
  axis: StickAxis;
  viewportRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
}) => {
  const isAtEndRef = useRef(true);
  const isScrollingToEndRef = useRef(false);
  const lastPosRef = useRef(0);
  const shownRef = useRef(false);
  const [showButton, setShowButton] = useState(false);

  const setShown = (next: boolean) => {
    if (shownRef.current === next) return;
    shownRef.current = next;
    setShowButton(next);
  };

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const { pos, size, client } = STICK_AXIS[axis];

    // The content size the last scroll position was judged against; see syncScroll.
    let settledSize = viewport[size];
    let prevClientSize = viewport[client];
    if (settledSize > prevClientSize) viewport[pos] = settledSize;
    isAtEndRef.current = true;
    isScrollingToEndRef.current = false;
    lastPosRef.current = Math.max(0, settledSize - prevClientSize);
    setShown(false);

    const syncScroll = (isTrusted: boolean) => {
      const scrollPos = viewport[pos];
      const scrollSize = viewport[size];
      const clientSize = viewport[client];
      const distance = scrollSize - scrollPos - clientSize;

      if (!isTrusted) {
        isScrollingToEndRef.current = false;
      } else if (isScrollingToEndRef.current) {
        if (distance < STICK_THRESHOLD_PX || scrollPos < lastPosRef.current) {
          isScrollingToEndRef.current = false;
        } else {
          lastPosRef.current = scrollPos;
          return;
        }
      }
      lastPosRef.current = scrollPos;

      // A scroll event runs before the resize observer, so content that grew since the last pin would read as the
      // user scrolling away and unpin the view. Judge against the size the observer last saw. A dispatched event comes
      // from code that resized the content itself to move the reader, so it's judged against the size now.
      const stickSize = isTrusted ? settledSize : scrollSize;
      // The scroll that code made queues a trusted event of its own, which runs before the observer too. Settle the
      // size now so that event can't read the grown content against the old size and pin the view again.
      if (!isTrusted) settledSize = scrollSize;
      const stickNear = stickSize - scrollPos - clientSize < STICK_THRESHOLD_PX;
      isAtEndRef.current = stickNear;
      setShown(!stickNear && distance > STICK_BUTTON_THRESHOLD_PX);
    };

    const onScroll = (e: Event) => syncScroll(e.isTrusted);
    const onScrollEnd = () => {
      if (!isScrollingToEndRef.current) return;
      isScrollingToEndRef.current = false;
      syncScroll(true);
    };

    let frame = 0;
    const ro = new ResizeObserver(() => {
      const scrollSize = viewport[size];
      const clientSize = viewport[client];
      if (scrollSize === settledSize && clientSize === prevClientSize) return;
      settledSize = scrollSize;
      prevClientSize = clientSize;

      if (scrollSize <= clientSize) {
        isAtEndRef.current = true;
        isScrollingToEndRef.current = false;
      }
      if (isAtEndRef.current) {
        if (scrollSize > clientSize) {
          isScrollingToEndRef.current = false;
          viewport[pos] = scrollSize;
          lastPosRef.current = scrollSize - clientSize;
        }
        if (shownRef.current) {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => setShown(false));
        }
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (isAtEndRef.current) return;
        const distance = viewport[size] - viewport[pos] - viewport[client];
        setShown(distance > STICK_BUTTON_THRESHOLD_PX);
      });
    });

    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("scrollend", onScrollEnd, { passive: true });
    ro.observe(content);
    ro.observe(viewport);
    return () => {
      cancelAnimationFrame(frame);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("scrollend", onScrollEnd);
      ro.disconnect();
    };
  }, [axis, viewportRef, contentRef]);

  if (!showButton) return null;

  const { scrollKey, size, pos, className, label, Icon } = STICK_AXIS[axis];
  const scrollToEnd = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    isAtEndRef.current = true;
    isScrollingToEndRef.current = !reducedMotion;
    lastPosRef.current = viewport[pos];
    setShown(false);
    viewport.scrollTo({
      [scrollKey]: viewport[size],
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <Button
      kind="bordered"
      size="xs"
      isPill
      className={className}
      onClick={scrollToEnd}
      ariaLabel={label}
    >
      <Icon size="xs" />
    </Button>
  );
};

export const ScrollArea = ({
  children,
  className = "",
  style,
  orientation = "vertical",
  enabled = true,
  stickToBottom = false,
  stickToRight = false,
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
  const nearBottomFiredRef = useRef(false);

  const handleNearBottom = (e: UIEvent<HTMLDivElement>) => {
    if (!onNearBottom) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const near = scrollHeight - scrollTop - clientHeight < nearBottomThreshold;
    if (near) {
      if (!nearBottomFiredRef.current) {
        nearBottomFiredRef.current = true;
        onNearBottom();
      }
    } else {
      nearBottomFiredRef.current = false;
    }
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
  const viewportStyle: CSSProperties =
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
          onScroll={onNearBottom ? handleNearBottom : undefined}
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

        {stickToBottom && (
          <StickToEnd axis="bottom" viewportRef={viewportRef} contentRef={contentRef} />
        )}
        {stickToRight && (
          <StickToEnd axis="right" viewportRef={viewportRef} contentRef={contentRef} />
        )}
      </BaseScrollArea.Root>
      {footerBlock}
    </>
  );
};
