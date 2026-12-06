"use client";

import { useVirtualizer } from "@tanstack/react-virtual";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";

/** The nearest scrolling ancestor. */
const scrollerOf = (el: HTMLElement) => {
  for (let p = el.parentElement; p; p = p.parentElement)
    if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  throw new Error("useRowWindow: the list has no scrolling ancestor");
};

/**
 * Narrows a list of `count` rows to the ones its scrolling ancestor shows, measuring rows as they render. The list
 * renders rows `start` to `end` and pads itself with `style` to its full height.
 */
export function useRowWindow(listRef: RefObject<HTMLElement | null>, count: number) {
  const [scroller, setScroller] = useState<HTMLElement | null>(null);
  const [scrollMargin, setScrollMargin] = useState(0);
  // Rows not yet rendered are estimated at the last measured height.
  const rowHeight = useRef(32);
  // oxlint-disable-next-line react/incompatible-library -- @tanstack/react-virtual returns unmemoizable functions
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => scroller,
    estimateSize: () => rowHeight.current,
    overscan: 10,
    scrollMargin,
  });
  const items = virtualizer.getVirtualItems();
  useLayoutEffect(() => {
    if (listRef.current) setScroller(scrollerOf(listRef.current));
  }, [listRef]);
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    // Rounded: sub-pixel noise would re-render every scroll frame.
    if (scroller)
      setScrollMargin(
        Math.round(
          list.getBoundingClientRect().top -
            scroller.getBoundingClientRect().top +
            scroller.scrollTop,
        ),
      );
    [...list.children].forEach((row, i) => {
      const item = items[i];
      if (!item) return;
      rowHeight.current = row.getBoundingClientRect().height;
      virtualizer.resizeItem(item.index, rowHeight.current);
    });
  }, [listRef, scroller, virtualizer, items]);

  const first = items[0];
  const last = items.at(-1);
  return {
    start: first?.index ?? 0,
    end: last ? last.index + 1 : 0,
    /** Scrolls row `index` into view, with `center` to the middle when it's off screen. */
    scrollTo: (index: number, center = false) => {
      const { startIndex = 0, endIndex = -1 } = virtualizer.range ?? {};
      const offScreen = index < startIndex || index > endIndex;
      virtualizer.scrollToIndex(index, { align: center && offScreen ? "center" : "auto" });
    },
    style: {
      paddingTop: first ? first.start - scrollMargin : 0,
      paddingBottom: last ? virtualizer.getTotalSize() + scrollMargin - last.end : 0,
    },
  };
}
