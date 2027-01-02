"use client";

import type { SplitGroupProps, SplitNumeric, SplitPanel, SplitSize } from "../types";
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { jo } from "../utils/jo";
import { clamp, frScale, redistributeDelta, SPLIT_GUTTER_PX } from "./Split.helpers";

const DEFAULT_SIZE: SplitSize = "1fr";
const VUI_STEP_PX = 22;

const wToPx = (v: SplitNumeric | undefined, fallback: number): number =>
  v == null ? fallback : v * VUI_STEP_PX;

const tpl = (sizes: string[]) => sizes.join(` ${SPLIT_GUTTER_PX}px `);
const roundPx = (v: number): SplitSize => `${Math.round(v * 100) / 100}px` as SplitSize;
const roundFr = (v: number): SplitSize => `${Math.round(v * 1000) / 1000}fr` as SplitSize;
const isFrSize = (v: string) => v.endsWith("fr");
const isSameUnit = (a: SplitSize, b: SplitSize) => a.slice(-2) === b.slice(-2);
const isValidSize = (v: unknown): v is SplitSize =>
  typeof v === "string" && /^(0|[1-9]\d*)(\.\d+)?(fr|px)$/.test(v);
const sizeOf = (p: SplitPanel, w: Record<string, SplitSize>) =>
  w[p.id] ?? p.defaultSize ?? DEFAULT_SIZE;
const boundsOf = (p: SplitPanel) =>
  [wToPx(p.min_w, 0), wToPx(p.max_w, Number.POSITIVE_INFINITY)] as const;
const isAutoFixed = (p: SplitPanel) =>
  Boolean(p.isFixed && !p.defaultSize && p.min_w == null && p.max_w == null);
const resolvedPx = (p: SplitPanel, size: SplitSize) => {
  const [min, max] = boundsOf(p);
  if (!size.endsWith("px")) return { min, clamped: null };
  const px = roundPx(clamp(Number.parseFloat(size), min, max));
  return { min, clamped: p.maxFraction ? `min(${px}, ${p.maxFraction * 100}%)` : px };
};
const trackOf = (p: SplitPanel, w: Record<string, SplitSize>, scale: number) => {
  if (isAutoFixed(p)) return "max-content";
  const size = p.isFixed && p.defaultSize ? p.defaultSize : sizeOf(p, w);
  const { min, clamped } = resolvedPx(p, size);
  // Unrounded, since rounding each scaled track can bring their sum back below 1.
  const track = clamped ?? `${Number.parseFloat(size) * scale}fr`;
  return min > 0 ? `minmax(${min}px, ${track})` : track;
};
const floatingWidthOf = (p: SplitPanel, w: Record<string, SplitSize>) => {
  const { min, clamped } = resolvedPx(p, sizeOf(p, w));
  if (!clamped) return p.maxFraction ? `${p.maxFraction * 100}%` : undefined;
  return min > 0 ? `max(${min}px, ${clamped})` : clamped;
};
const seed = (
  panels: SplitPanel[],
  prev: Record<string, SplitSize | undefined>,
): Record<string, SplitSize> =>
  Object.fromEntries(
    panels.map((p) => {
      const fallback = p.defaultSize ?? DEFAULT_SIZE;
      const saved = prev[p.id];
      return [
        p.id,
        isValidSize(saved) && (p.isFixed || isSameUnit(saved, fallback)) ? saved : fallback,
      ];
    }),
  );

const loadSaved = (key: string | undefined): Record<string, SplitSize> => {
  if (!key) return {};
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(`vui-split-${key}`) ?? "{}");
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const out: Record<string, SplitSize> = {};
    for (const [k, v] of Object.entries(raw)) if (isValidSize(v)) out[k] = v;
    return out;
  } catch {
    return {};
  }
};

const RESIZE_THRESHOLD_PX = 0.5;
const subscribeNoop = () => () => {};

export const SplitGroup = ({
  id,
  panels,
  className = "",
  gap,
  mobileActiveId,
  mobileStack,
  showLine,
}: SplitGroupProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const cleanupDrag = useRef<(() => void) | undefined>(undefined);
  const draggingRef = useRef(false);
  const [dragTemplate, setDragTemplate] = useState<string | null>(null);
  const storageIds = panels.map((p) => p.storageId ?? id);
  const storageKey = storageIds.join("|");

  if (panels.length < 2 || panels.length > 4) {
    console.warn(`SplitGroup expects 2 to 4 panels; got ${panels.length}`);
  }

  // Saved widths load on the client after SSR hydration, and again whenever the storage key changes.
  // Both happen before paint and before the resize observer below adjusts them; until then nothing saves.
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  // Keyed by panel ids, default sizes, and fixedness (not the `panels` array), because call sites pass a fresh array
  // each render; expanding a collapsed panel from fresh storage must reseed when its defaultSize/isFixed change.
  const idsKey = panels.map((p) => `${p.id}:${p.defaultSize ?? ""}:${p.isFixed ? 1 : 0}`).join("|");
  // The widths with the storage key and ids they were loaded or seeded for, in one state: React drops an update made
  // while rendering once it replays an update skipped earlier, so separate states could pair one key with another's
  // widths, which would then save under it. Dropped together, the key mismatches again and the widths reload.
  const [split, setSplit] = useState<{
    key?: string;
    ids: string;
    widths: Record<string, SplitSize>;
  }>(() => ({
    ids: idsKey,
    widths: seed(panels, {}),
  }));
  const { widths } = split;
  const setWidths = useCallback(
    (update: (prev: Record<string, SplitSize>) => Record<string, SplitSize>) =>
      setSplit((prev) => {
        const next = update(prev.widths);
        return next === prev.widths ? prev : { ...prev, widths: next };
      }),
    [],
  );
  if (isClient && split.key !== storageKey) {
    const saved = Object.fromEntries(panels.map((p, i) => [p.id, loadSaved(storageIds[i])[p.id]]));
    setSplit({ key: storageKey, ids: idsKey, widths: seed(panels, saved) });
  } else if (idsKey !== split.ids) {
    // `seed` preserves existing widths for unchanged ids.
    setSplit({ ...split, ids: idsKey, widths: seed(panels, widths) });
  }

  useEffect(() => () => cleanupDrag.current?.(), []);

  const latestRef = useRef({ panels, storageIds, storageKey });
  latestRef.current = { panels, storageIds, storageKey };

  useEffect(() => {
    const { panels: curPanels, storageIds: curIds, storageKey: curKey } = latestRef.current;
    if (split.key !== curKey) return;
    const saved: Record<string, Record<string, SplitSize>> = {};
    curPanels.forEach((p, i) => {
      const key = curIds[i];
      const size = split.widths[p.id];
      if (key && size) (saved[key] ??= {})[p.id] = size;
    });
    try {
      for (const [key, sizes] of Object.entries(saved)) {
        localStorage.setItem(`vui-split-${key}`, JSON.stringify(sizes));
      }
    } catch {
      /* quota exceeded */
    }
  }, [split]);

  const visible = useMemo(() => panels.filter((p) => p.show !== false && !p.isFloating), [panels]);
  const gridTemplate = useMemo(() => {
    if (visible.length === 0) return "1fr";
    const scale = frScale(visible.map((p) => (isAutoFixed(p) ? "0px" : sizeOf(p, widths))));
    return tpl(visible.map((p) => trackOf(p, widths, scale)));
  }, [visible, widths]);

  const readLayout = useCallback(() => {
    if (!ref.current) return null;
    const cols = getComputedStyle(ref.current).gridTemplateColumns.split(/\s+/).filter(Boolean);
    const start = visible.map((_, i) => cols[i * 2] ?? "");
    // Unlaid-out DOM (jsdom or `display: none`) reports unresolved tracks like `minmax(...)`; never clamp `0` over saved widths.
    if (start.some((c) => !/^\d+(\.\d+)?px$/.test(c))) return null;
    const width = ref.current.clientWidth;
    return {
      start: start.map(Number.parseFloat),
      mins: visible.map((p) => wToPx(p.min_w, 0)),
      maxs: visible.map((p) =>
        Math.min(
          wToPx(p.max_w, Number.POSITIVE_INFINITY),
          p.maxFraction ? p.maxFraction * width : Number.POSITIVE_INFINITY,
        ),
      ),
    };
  }, [visible]);

  // The drag only ever moves panels at `pivot` and `pivot + 1`. Panels stored
  // as fr stay fr (we recompute their fr value relative to the fr space so the
  // ratio with other fr panels updates correctly); px-stored panels stay px.
  const commitResize = (start: number[], next: number[], pivot: number) =>
    setWidths((prev) => {
      const touchedIdx = [pivot, pivot + 1].filter(
        (i) =>
          i < visible.length && Math.abs((next[i] ?? 0) - (start[i] ?? 0)) > RESIZE_THRESHOLD_PX,
      );
      if (touchedIdx.length === 0) return prev;

      let frSpace = 0;
      let totalFr = 0;
      visible.forEach((p, i) => {
        if (p.isFixed) return;
        const w = prev[p.id] ?? p.defaultSize ?? DEFAULT_SIZE;
        if (isFrSize(w)) {
          frSpace += start[i] ?? 0;
          totalFr += Number.parseFloat(w);
        }
      });

      const updated = { ...prev };
      for (const i of touchedIdx) {
        const p = visible[i];
        if (!p) continue;
        const w = prev[p.id] ?? p.defaultSize ?? DEFAULT_SIZE;
        if (isFrSize(w)) {
          if (frSpace > 0 && totalFr > 0) {
            updated[p.id] = roundFr(((next[i] ?? 0) / frSpace) * totalFr);
          }
        } else {
          updated[p.id] = roundPx(next[i] ?? 0);
        }
      }
      return updated;
    });

  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined" || !ref.current) return;
    const sync = () => {
      if (draggingRef.current) return;
      const layout = readLayout();
      if (!layout) return;
      setWidths((prev) => {
        let changed = false;
        const next = { ...prev };
        visible.forEach((p, i) => {
          if (p.isFixed || !sizeOf(p, prev).endsWith("px")) return;
          const [min, max] = boundsOf(p);
          const curStart = layout.start[i] ?? 0;
          const clamped = clamp(curStart, min, max);
          if (Math.abs(clamped - curStart) > RESIZE_THRESHOLD_PX) {
            next[p.id] = roundPx(clamped);
            changed = true;
          }
        });
        return changed ? next : prev;
      });
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [visible, readLayout, setWidths]);

  const startDrag = (pivot: number) => (e: ReactPointerEvent<HTMLDivElement>) => {
    const layout = readLayout();
    if (!layout) return;
    e.preventDefault();
    const gutter = e.currentTarget;
    gutter.setPointerCapture(e.pointerId);
    const startX = e.clientX;
    const line = gutter.querySelector(".vui-split-spring path");
    let cur = [...layout.start];
    let moved = false;
    let bend = 0;
    let velocity = 0;
    let target = 0;
    let frame = 0;
    draggingRef.current = true;

    const curve = (nextTarget: number) => {
      target = clamp(nextTarget, -12, 12);
      if (frame) return;
      const animate = () => {
        velocity = (velocity + (target - bend) * 0.2) * 0.76;
        bend += velocity;
        line?.setAttribute("d", `M 160 0 Q ${160 + bend} 50 160 100`);
        frame =
          Math.abs(target - bend) + Math.abs(velocity) > 0.1 ? requestAnimationFrame(animate) : 0;
      };
      frame = requestAnimationFrame(animate);
    };

    const move = (ev: PointerEvent) => {
      moved = true;
      const next = redistributeDelta(
        layout.start,
        layout.mins,
        layout.maxs,
        pivot,
        ev.clientX - startX,
      );
      cur = next;
      curve((ev.clientX - startX) * 0.25);
      setDragTemplate(tpl(next.map(roundPx)));
    };

    const stop = (commit: boolean, isCleanup = false) => {
      if (isCleanup) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
      } else {
        curve(0);
      }
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", cancel);
      cleanupDrag.current = undefined;
      draggingRef.current = false;
      try {
        gutter.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
      setDragTemplate(null);
      if (commit && moved) {
        commitResize(layout.start, cur, pivot);
      }
    };
    const end = () => stop(true);
    const cancel = () => stop(false);

    cleanupDrag.current?.();
    cleanupDrag.current = () => stop(false, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", cancel);
  };

  const keyResize = (pivot: number) => (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 10 : e.key === "ArrowLeft" ? -10 : 0;
    if (!step) return;
    const layout = readLayout();
    if (!layout) return;
    e.preventDefault();
    const delta = e.shiftKey ? step * 4 : step;
    commitResize(
      layout.start,
      redistributeDelta(layout.start, layout.mins, layout.maxs, pivot, delta),
      pivot,
    );
  };

  if (visible.length === 0 && !panels.some((p) => p.show !== false && p.isFloating)) return null;

  const mobilePanels = mobileStack ?? (mobileActiveId != null ? [mobileActiveId] : []);
  const mobileActiveVisible = panels.some((p) => p.show !== false && mobilePanels.includes(p.id));

  const gapStyle =
    gap &&
    ({
      "--vui-split-gap":
        gap === "none" ? "0px" : `max(0px, calc((var(--gap-${gap}) - ${SPLIT_GUTTER_PX}px) / 2))`,
    } as CSSProperties);

  return (
    <div
      ref={ref}
      className={jo(["vui", "vui-split", mobileActiveVisible && "vui-split-mobile", className])}
      style={{ gridTemplateColumns: dragTemplate ?? gridTemplate, ...gapStyle }}
    >
      {panels.flatMap<ReactNode>((p) => {
        if (p.show === false) {
          return p.keepMounted
            ? [
                <div key={`p-${p.id}`} hidden className="vui-split-panel">
                  {p.content}
                </div>,
              ]
            : [];
        }
        const mobileOrder = mobilePanels.indexOf(p.id);
        if (p.isFloating) {
          return [
            <div
              key={`p-${p.id}`}
              className={jo([
                "vui-split-panel is-floating",
                mobileOrder >= 0 && "vui-split-panel-active",
              ])}
              style={
                {
                  width: floatingWidthOf(p, widths),
                  ...(mobileOrder >= 0 && { "--vui-split-mobile-order": mobileOrder }),
                } as CSSProperties
              }
            >
              {p.content}
            </div>,
          ];
        }
        const i = visible.indexOf(p);
        const nodes: ReactNode[] = [
          <div
            key={`p-${p.id}`}
            className={jo([
              "vui-split-panel",
              p.isFixed && "is-fixed",
              mobileOrder >= 0 && "vui-split-panel-active",
            ])}
            style={
              mobileOrder >= 0
                ? ({ "--vui-split-mobile-order": mobileOrder } as CSSProperties)
                : undefined
            }
          >
            {p.content}
          </div>,
        ];
        const nextPanel = visible[i + 1];
        if (nextPanel && (p.isFixed || nextPanel.isFixed)) {
          nodes.push(
            <div key={`g-${p.id}`} className="vui-split-gutter is-fixed">
              {showLine && <div className="line-vertical" />}
            </div>,
          );
        } else if (nextPanel) {
          nodes.push(
            <div
              key={`g-${p.id}`}
              aria-label={`Resize ${p.id} and ${nextPanel.id}`}
              aria-orientation="vertical"
              className="vui-split-gutter"
              onKeyDown={keyResize(i)}
              onPointerDown={startDrag(i)}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- WAI-ARIA interactive window splitter with child SVG cannot be a void <hr>
              role="separator"
              tabIndex={0}
            >
              <svg
                aria-hidden="true"
                className="vui-split-spring"
                preserveAspectRatio="none"
                viewBox="0 0 320 100"
              >
                <path d="M 160 0 Q 160 50 160 100" />
              </svg>
              {showLine && <div className="line-vertical" />}
            </div>,
          );
        }
        return nodes;
      })}
    </div>
  );
};
