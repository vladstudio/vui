"use client";

import type { CSSProperties, ReactNode } from "react";
import {
  Fragment,
  memo,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useRowWindow } from "../hooks/useRowWindow";
import type { TableProps, TableRow, WidthValue } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps } from "./Base";
import { Checkbox } from "./Checkbox";
import { nextAnchor, rangeIds } from "./CheckboxGroup.helpers";
import { ContextMenu } from "./ContextMenu";
import { Group } from "./Group";
import { IconChevronDown, IconChevronUp, IconDots } from "./Icon";
import { Text } from "./Text";
import { Truncate } from "./Truncate";

export const getRowId = (row: object, index: number) => (row as TableRow).id ?? index;

/** Elements whose clicks a row's action leaves alone. */
const INTERACTIVE = "a, button, input, select, textarea, label, [role='button'], [role='checkbox']";

const MIN_COL_PX = 40;

type RenderWindowRow = (index: number) => ReactNode;

// Reuse the overlap between scroll windows. React releases a row's cells when it leaves the window.
const WindowRow = memo(function WindowRow({
  index,
  renderRow,
}: {
  index: number;
  renderRow: RenderWindowRow;
}) {
  return renderRow(index);
});

function WindowBody({ rows, renderRow }: { rows: object[]; renderRow: RenderWindowRow }) {
  const ref = useRef<HTMLTableSectionElement>(null);
  const { start, end, style } = useRowWindow(ref, rows.length);
  const vars = {
    "--table-window-top": `${style.paddingTop}px`,
    "--table-window-bottom": `${style.paddingBottom}px`,
  };
  return (
    <tbody ref={ref} className="vui-table-window" style={vars as CSSProperties}>
      {Array.from({ length: end - start }, (_, i) => {
        const index = start + i;
        return (
          <WindowRow key={getRowId(rows[index]!, index)} index={index} renderRow={renderRow} />
        );
      })}
    </tbody>
  );
}

const warned = new Set<string>();
const warnOnce = (message: string) => {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
};

export const Table = <TRow extends object = TableRow>({
  columns,
  rows: flatRows,
  groups,
  hasHead = true,
  activeMode = "none",
  activeState,
  selectedRows,
  contextMenu,
  rowKind,
  rowAction,
  wrapRow,
  size = "sm",
  headSize = "xs",
  pad,
  truncateCells = true,
  className,
  sortBy = null,
  order = null,
  onSort,
  max_w,
  min_w,
  fixedLayout = false,
  resizable = false,
  rowLines = false,
  columnLines = false,
  valign = "top",
  virtualized = false,
  isResponsive = false,
  isHeadSticky = false,
  ariaLabel,
}: TableProps<TRow>) => {
  const tableRef = useRef<HTMLTableElement>(null);
  const headRef = useRef<HTMLTableSectionElement>(null);
  const rows = flatRows ?? [];
  const cleanupResize = useRef<(() => void) | undefined>(undefined);
  if (wrapRow && contextMenu) warnOnce("Table: `wrapRow` overrides `contextMenu`; pass only one.");
  if (groups && virtualized)
    warnOnce("Table: `groups` does not support `virtualized`; `virtualized` is ignored.");
  if (isHeadSticky && min_w != null)
    warnOnce(
      "Table: `min_w` creates a horizontal scroll container, which prevents `isHeadSticky` from sticking to an outer scroller.",
    );

  // Widths are frozen px from the first drag, keyed by column; drop them when the column set changes so
  // added/renamed columns aren't stuck with stale widths (same re-seed trick as Split). Reordering keeps them.
  const colIdsKey = columns
    .map((c) => c.value)
    .sort()
    .join("|");
  // The table's px width once columns are sized: their sum, so widening a column (the last one too) scrolls the
  // table instead of squeezing the others, and narrowing one leaves space rather than stretching the rest.
  const [sized, setSized] = useState<{
    key: string;
    colWidths: Record<string, number>;
    tableWidth: number;
  } | null>(null);
  if (sized && sized.key !== colIdsKey) {
    setSized(null);
  }
  const colWidths = sized?.key === colIdsKey ? sized.colWidths : null;
  const tableWidth = sized?.key === colIdsKey ? sized.tableWidth : null;
  const resolvedPad = pad ?? [size, "lg"];
  const cellPad = getBaseProps({ pad: resolvedPad });
  const cellPadClass = cellPad.style ? "vui-pad" : "vui-pad-none";
  const cellPadStyle = cellPad.style;
  const tableId = useId();
  const anchorRef = useRef<string | number | null>(null);
  const isRowMode = activeMode === "row";
  const isCellMode = activeMode === "cell";
  const activeRowId = activeState?.[0]?.activeRowId ?? null;
  const activeColumn = activeState?.[0]?.activeColumn ?? null;
  // An empty selection already tells us the header is unchecked. Leave offscreen rows untouched.
  const getRowIds = () => (groups ? groups.flatMap((group) => group.rows) : rows).map(getRowId);
  const selectedRowIds = selectedRows?.state[0] ?? [];
  const selectedRowIdSet = new Set(selectedRowIds);
  const rowIds = selectedRowIds.length ? getRowIds() : null;
  const selectedVisibleRowCount =
    rowIds?.filter((rowId) => selectedRowIdSet.has(rowId)).length ?? 0;
  const isAllRowsSelected =
    selectedVisibleRowCount > 0 && selectedVisibleRowCount === rowIds?.length;
  const isIndeterminate = selectedVisibleRowCount > 0 && !isAllRowsSelected;
  const updateActive = (rowId: string | number | null, column: string | null) => {
    activeState?.[1](rowId == null ? null : { activeRowId: rowId, activeColumn: column });
  };
  const setRowSelected = (rowId: string | number, isSelected: boolean) => {
    if (!selectedRows) return;
    const nextRowIds = isSelected
      ? selectedRowIdSet.has(rowId)
        ? selectedRowIds
        : [...selectedRowIds, rowId]
      : selectedRowIds.filter((selectedId) => selectedId !== rowId);
    selectedRows.state[1](nextRowIds);
  };
  const toggleAllSelected = () => {
    anchorRef.current = null;
    if (!selectedRows) return;
    const isSelected = selectedRows.selectAllWhenMixed
      ? !isAllRowsSelected
      : selectedVisibleRowCount === 0;
    const ids = rowIds ?? getRowIds();
    if (isSelected) {
      selectedRows.state[1]([
        ...selectedRowIds,
        ...ids.filter((rowId) => !selectedRowIdSet.has(rowId)),
      ]);
    } else {
      const rowIdSet = new Set(ids);
      selectedRows.state[1](selectedRowIds.filter((selectedId) => !rowIdSet.has(selectedId)));
    }
  };
  const onRowCheck = (
    rowId: string | number,
    nextSelected: boolean,
    event: { shiftKey?: boolean } | undefined,
  ) => {
    if (!selectedRows) return;
    if (event?.shiftKey) {
      selectedRows.state[1](rangeIds(rowId, rowIds ?? getRowIds(), anchorRef.current));
      return;
    }
    setRowSelected(rowId, nextSelected);
    anchorRef.current = nextAnchor(anchorRef.current, rowId, nextSelected);
  };
  // `table-layout: fixed` sizes columns from the cell `width`, so a column floor must be
  // emitted as `vui-w-*`; a `vui-min-w-*` floor is ignored there and the column squashes.
  const resolvedColumns = columns.map((column) => {
    const widthProps = fixedLayout
      ? { w: column.w ?? column.min_w, max_w: column.max_w }
      : { w: column.w, min_w: column.min_w, max_w: column.max_w };
    // A growing column has no width, so `table-layout: fixed` gives it what the others leave.
    const isGrowing = fixedLayout && column.grow;
    return {
      ...column,
      // Once the user has sized columns, inline widths take over entirely.
      widthBase:
        !colWidths && !isGrowing && (column.w || column.min_w || column.max_w)
          ? getBaseProps({ ...widthProps, pad: resolvedPad })
          : null,
    };
  });
  // The table never narrows below its columns' widths, so the growing column keeps its own as its floor and the
  // table scrolls instead. Scale widths are `--w-*` variables; the selection column is its checkbox plus padding.
  const floorWidth = (() => {
    if (!fixedLayout || colWidths || !columns.some((column) => column.grow)) return undefined;
    const widths = columns.map((column) => column.w ?? column.min_w);
    if (!widths.every((w) => typeof w === "number")) return undefined;
    const parts = widths.map((w) => `var(--w-${w})`);
    if (selectedRows) {
      const padH = Array.isArray(resolvedPad) ? resolvedPad[1] : resolvedPad;
      parts.push(padH === "none" ? "var(--size-sm)" : `var(--size-sm) + 2 * var(--pad-${padH})`);
    }
    return `calc(${parts.join(" + ")})`;
  })();

  useEffect(() => () => cleanupResize.current?.(), []);

  // Group headers stick under the table header, whatever its height.
  const hasStickyGroups = isHeadSticky && !!groups && hasHead;
  useEffect(() => {
    const head = headRef.current;
    if (!hasStickyGroups || !head) return;
    const update = () =>
      tableRef.current?.style.setProperty("--vui-table-head-h", `${head.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(head);
    return () => observer.disconnect();
  }, [hasStickyGroups]);

  // Freeze every column at its current rendered width, then track the dragged edge.
  const startResize = (colIndex: number, e: ReactPointerEvent) => {
    e.preventDefault();
    cleanupResize.current?.();
    const measured: Record<string, number> = {};
    tableRef.current
      ?.querySelectorAll<HTMLTableCellElement>("thead th[data-col-value]")
      .forEach((cell) => (measured[cell.dataset.colValue ?? ""] = cell.offsetWidth));
    const colValue = columns[colIndex]?.value ?? "";
    const column = resolvedColumns[colIndex];
    if (!column) return;
    // Bounds come from two sources: scale values (1-80) are `--w-*` custom properties, while
    // 0 / "third" / "half" / "full" compile to direct CSS values with no variable. Resolve the
    // latter against the table's rendered width; anything unresolvable returns null so the
    // caller's fallback applies (a raw parseFloat of a missing var would yield NaN, which `??`
    // does not replace).
    const widthToPx = (v: WidthValue | null | undefined): number | null => {
      if (v == null) return null;
      if (v === 0) return 0;
      if (v === "third" || v === "half" || v === "full") {
        const tablePx = tableRef.current?.offsetWidth;
        if (!tablePx) return null;
        return v === "third" ? tablePx / 3 : v === "half" ? tablePx / 2 : tablePx;
      }
      const px = Number.parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(`--w-${v}`),
      );
      return Number.isFinite(px) ? px : null;
    };
    const min = widthToPx(column.min_w) ?? MIN_COL_PX;
    const max = widthToPx(column.max_w) ?? Number.POSITIVE_INFINITY;
    const start = { ...measured, [colValue]: measured[colValue] ?? 0 };
    const startX = e.clientX;
    const head = e.currentTarget.parentElement;
    if (!head) return;
    const table = tableRef.current;
    const startTable = table?.offsetWidth ?? 0;
    let width = start[colValue] ?? 0;
    setSized({ key: colIdsKey, colWidths: start, tableWidth: startTable });
    // Drag styles the header cell directly: re-rendering every row per pointer move drops frames.
    const onMove = (ev: PointerEvent) => {
      const base = start[colValue] ?? 0;
      width = Math.min(max, Math.max(min, base + ev.clientX - startX));
      head.style.width = `${width}px`;
      if (table) table.style.width = `${startTable + width - base}px`;
    };
    const detach = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      cleanupResize.current = undefined;
    };
    const stop = () => {
      detach();
      const base = start[colValue] ?? 0;
      setSized({
        key: colIdsKey,
        colWidths: { ...start, [colValue]: width },
        tableWidth: startTable + width - base,
      });
    };
    cleanupResize.current = detach;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  };

  const renderRow = (row: TRow, rowIndex: number) => {
    const rowId = getRowId(row, rowIndex);
    const isSelected = selectedRowIdSet.has(rowId);
    // Two independent axes, each with its own class/owner:
    //   is-active   — the single row opened via activeMode="row" (activeState)
    //   is-selected — a row in the multi-select set (selectedRows)
    // They compose (Linear-style: a row can be active AND selected) without an OR
    // fusing the two states into one derivation.
    const isActiveRow = isRowMode && activeRowId === rowId;
    const action = isRowMode ? undefined : rowAction?.(row);
    const runAction = action
      ? (event: ReactMouseEvent<HTMLTableRowElement>) => {
          // Ignore clicks from portals (dialogs, drawers) and interactive controls inside the row.
          if (!event.currentTarget.contains(event.target as Node)) return;
          if ((event.target as Element).closest(INTERACTIVE) !== null) return;
          action(event);
        }
      : undefined;

    const tr = (
      <tr
        key={rowId}
        className={jo([
          // Every row is a hover boundary, so a cell can reveal controls on row hover (`showOnBoundaryHover`).
          "vui-table-row is-hover-boundary",
          isActiveRow && "is-active",
          isSelected && "is-selected",
          rowKind?.(row) && `vui-table-row-${rowKind(row)}`,
          action && "is-clickable",
        ])}
        onClick={
          isRowMode
            ? (event) => {
                if (!event.currentTarget.contains(event.target as Node)) return;
                updateActive(activeRowId === rowId ? null : rowId, null);
              }
            : runAction
        }
        onMouseDown={
          action
            ? (event) => {
                if (event.shiftKey) event.preventDefault(); // shift-click acts on the row, not on a text selection
              }
            : undefined
        }
      >
        {selectedRows && (
          <td
            className={jo(["vui-table-cell", "vui-table-checkbox-cell", cellPadClass])}
            style={cellPadStyle}
          >
            <Group
              className={jo([!isSelected && "show-on-boundary-hover"])}
              onClick={(event) => event.stopPropagation()}
              onMouseDown={(event) => {
                if (event.shiftKey) event.preventDefault(); // stop native text-selection extension on shift-click
              }}
            >
              <Checkbox
                id={`${tableId}-select-${rowId}`}
                state={[
                  isSelected,
                  (next: boolean, details?: { event?: unknown }) =>
                    onRowCheck(rowId, next, details?.event as { shiftKey?: boolean } | undefined),
                ]}
                ariaLabel={selectedRows.ariaLabel?.(row) ?? "Select row"}
                isStatic
                cardProps={{ align: "center", pad: "none" }}
              />
            </Group>
          </td>
        )}
        {resolvedColumns.map((col) => {
          const isActiveCell = isCellMode && activeRowId === rowId && activeColumn === col.value;
          const value = (row as Record<string, unknown>)[col.value];
          const renderedCell = col.renderCell ? col.renderCell(value, row) : (value as ReactNode);
          const cellContent = <Text size={size}>{renderedCell}</Text>;
          const shouldTruncate = col.truncate ?? truncateCells;
          // Once the user has sized columns, the frozen widths govern the cells (the drag
          // clamp respects a column's own max_w, so that cap stays); the table-level cap
          // must yield, or a column dragged wider than it just shows blank space.
          const cellMaxW = colWidths != null ? col.max_w : (col.max_w ?? max_w);

          return (
            <td
              key={col.value}
              style={col.widthBase ? col.widthBase.style : cellPadStyle}
              className={jo([
                "vui-table-cell",
                col.widthBase ? col.widthBase.className : cellPadClass,
                col.align && `vui-table-align-${col.align}`,
                col.hideWhenNarrow && "is-narrow-hidden",
                col.className,
                isActiveCell && "is-active",
              ])}
              data-label={
                hasHead ? (typeof col.label === "string" ? col.label : col.cellLabel) : undefined
              }
              // Cell mode makes the active cell addressable from the DOM so
              // consumers (e.g. Sheet) can anchor editors to the exact `td`.
              data-row-id={isCellMode ? rowId : undefined}
              data-col-value={isCellMode ? col.value : undefined}
              // Focusable so closing a cell editor returns focus here instead of
              // leaking to the first tabbable element of the surrounding page.
              tabIndex={isCellMode ? -1 : undefined}
              onClick={
                isCellMode
                  ? () => {
                      const isCurrentlyActive = activeRowId === rowId && activeColumn === col.value;
                      updateActive(
                        isCurrentlyActive ? null : rowId,
                        isCurrentlyActive ? null : col.value,
                      );
                    }
                  : undefined
              }
            >
              {cellMaxW != null ? (
                <div {...getBaseProps({ max_w: cellMaxW, pad: "none" })}>
                  {shouldTruncate ? <Truncate>{cellContent}</Truncate> : cellContent}
                </div>
              ) : shouldTruncate ? (
                <Truncate>{cellContent}</Truncate>
              ) : (
                cellContent
              )}
            </td>
          );
        })}
      </tr>
    );
    if (wrapRow) return <Fragment key={rowId}>{wrapRow(row, tr)}</Fragment>;
    return contextMenu ? (
      <ContextMenu key={rowId} trigger={tr}>
        {() => contextMenu(row)}
      </ContextMenu>
    ) : (
      tr
    );
  };

  const columnCount = resolvedColumns.length + (selectedRows ? 1 : 0);
  // A group's index offset, so rows without ids keep distinct keys across groups.
  let groupStart = 0;

  const tableMinW = min_w != null ? getBaseProps({ min_w, pad: "none" }) : null;
  const tableStyle = {
    ...tableMinW?.style,
    ...(tableWidth != null
      ? { width: tableWidth }
      : floorWidth
        ? { minWidth: floorWidth }
        : undefined),
  };

  return (
    <div className={jo(["vui-table-container", min_w != null && "vui-table-scroll", className])}>
      <table
        ref={tableRef}
        aria-label={ariaLabel}
        style={Object.keys(tableStyle).length > 0 ? tableStyle : undefined}
        className={jo([
          "vui vui-table",
          tableMinW?.className,
          (fixedLayout || colWidths != null) && "vui-table-fixed",
          rowLines && "vui-table-row-lines",
          columnLines && "vui-table-col-lines",
          isRowMode && "vui-table-active-row",
          isCellMode && "vui-table-active-cell",
          valign !== "top" && `vui-table-valign-${valign}`,
          isResponsive && "vui-table-responsive",
          isHeadSticky && "vui-table-head-sticky",
        ])}
      >
        {hasHead && (
          <thead ref={headRef} className="vui-table-head">
            <tr>
              {selectedRows && (
                <th
                  className={jo([
                    "vui-table-cell",
                    "head-cell",
                    "vui-table-checkbox-cell",
                    cellPadClass,
                  ])}
                  style={cellPadStyle}
                >
                  <Group onClick={(event) => event.stopPropagation()}>
                    <Checkbox
                      id={`${tableId}-select-all`}
                      state={[isAllRowsSelected, toggleAllSelected]}
                      indeterminate={isIndeterminate}
                      ariaLabel="Select all rows"
                      isStatic
                      cardProps={{ align: "center", pad: "none" }}
                    />
                  </Group>
                </th>
              )}
              {resolvedColumns.map((col, i) => {
                const sortField = col.sortField;
                const isSortable = Boolean(onSort && sortField);
                const isSortActive = sortBy === sortField;
                const SortIcon = isSortActive
                  ? order === "asc"
                    ? IconChevronUp
                    : IconChevronDown
                  : IconDots;
                // A cut-off header shows its whole label on hover.
                const label = truncateCells ? <Truncate tooltip>{col.label}</Truncate> : col.label;

                return (
                  <th
                    key={col.value}
                    data-col-value={col.value}
                    aria-sort={
                      isSortable && isSortActive
                        ? order === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    style={
                      colWidths
                        ? { ...cellPadStyle, width: colWidths[col.value] }
                        : col.widthBase
                          ? col.widthBase.style
                          : cellPadStyle
                    }
                    className={jo([
                      "vui-table-cell head-cell",
                      col.widthBase ? col.widthBase.className : cellPadClass,
                      col.align && `vui-table-align-${col.align}`,
                      col.hideWhenNarrow && "is-narrow-hidden",
                      col.className,
                    ])}
                  >
                    {isSortable && onSort && sortField ? (
                      <button
                        type="button"
                        onClick={() => {
                          const newOrder = sortBy === sortField && order === "asc" ? "desc" : "asc";
                          onSort(sortField, newOrder);
                        }}
                        className="vui sortable-header"
                      >
                        <Text size={headSize}>{label}</Text>
                        <SortIcon size="xs" kind={isSortActive ? "accent" : "muted"} />
                      </button>
                    ) : (
                      <Text size={headSize}>{label}</Text>
                    )}
                    {resizable && col.resizable !== false && (
                      <span
                        className="vui-table-resize-handle"
                        onPointerDown={(e) => startResize(i, e)}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
        )}
        {groups ? (
          groups.map((group) => {
            const start = groupStart;
            groupStart += group.rows.length;
            return (
              <tbody key={group.id} className="vui-table-group">
                {group.header != null && (
                  <tr
                    className={`vui-table-group-head is-hover-boundary vui-table-row-${group.kind ?? "muted"}`}
                  >
                    <th
                      scope="rowgroup"
                      colSpan={columnCount}
                      className={jo(["vui-table-cell", cellPadClass])}
                      style={cellPadStyle}
                    >
                      {group.header}
                    </th>
                  </tr>
                )}
                {group.rows.map((row, i) => renderRow(row, start + i))}
                {group.footer != null && (
                  <tr className="vui-table-group-foot">
                    <td colSpan={columnCount} className="vui-table-cell">
                      {group.footer}
                    </td>
                  </tr>
                )}
              </tbody>
            );
          })
        ) : virtualized ? (
          <WindowBody
            rows={rows}
            renderRow={(i) => {
              const r = rows[i];
              return r ? renderRow(r, i) : null;
            }}
          />
        ) : (
          <tbody>{rows.map(renderRow)}</tbody>
        )}
      </table>
    </div>
  );
};
