"use client";

import {
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
  subYears,
} from "date-fns";
import { useMemo, useState } from "react";
import type { CalendarProps } from "../types";
import { jo } from "../utils/jo";
import { Button } from "./Button";
import { Group } from "./Group";
import {
  IconCalendarEvent,
  IconChevronLeft,
  IconChevronRight,
  IconDoubleChevronLeft,
  IconDoubleChevronRight,
} from "./Icon";
import { Text } from "./Text";
import { VGroup } from "./VGroup";

const parseDate = (d: string | null | undefined) => {
  if (!d) return null;
  try {
    const parsed = parseISO(d);
    return isValid(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const Calendar = ({
  selectedDate,
  selectedDateEnd,
  onSelectDate,
  disableBefore,
  disableAfter,
  className,
  ...props
}: CalendarProps) => {
  const [month, setMonth] = useState(() => parseDate(selectedDate) ?? new Date());
  const [today] = useState(() => new Date());
  const beforeDate = useMemo(() => parseDate(disableBefore), [disableBefore]);
  const afterDate = useMemo(() => parseDate(disableAfter), [disableAfter]);
  const selected = useMemo(() => parseDate(selectedDate), [selectedDate]);
  const selectedEnd = useMemo(() => parseDate(selectedDateEnd), [selectedDateEnd]);
  const days = useMemo(
    () =>
      eachDayOfInterval({
        start: startOfWeek(startOfMonth(month)),
        end: endOfWeek(endOfMonth(month)),
      }),
    [month],
  );
  const isDisabled = (d: Date) => (beforeDate && d < beforeDate) || (afterDate && d > afterDate);
  const handleClick = (d: Date) => !isDisabled(d) && onSelectDate?.(format(d, "yyyy-MM-dd"));

  return (
    <VGroup w={14} gap="xs" className={jo(["vui calendar", className])} {...props}>
      <Group justify="between" align="center" gap="xs" pad="xs">
        <Text isBold aria-live="polite">
          {format(month, "MMMM yyyy")}
        </Text>
        {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- VUI2 Group flex container cannot use native fieldset */}
        <Group gap="xs" role="group" aria-label="Calendar navigation" noShrink>
          {["Previous year", "Previous month"].map((label, i) => (
            <Button
              key={label}
              kind="ghost"
              size="xs"
              pad="none"
              aria-label={label}
              onClick={() => setMonth((m) => (i === 0 ? subYears(m, 1) : subMonths(m, 1)))}
            >
              {i === 0 ? <IconDoubleChevronLeft size="xs" /> : <IconChevronLeft size="xs" />}
            </Button>
          ))}
          <Button
            kind="ghost"
            size="xs"
            pad="none"
            onClick={() => setMonth(new Date())}
            aria-label="Go to today"
          >
            <IconCalendarEvent size="xs" />
          </Button>
          {["Next month", "Next year"].map((label, i) => (
            <Button
              key={label}
              kind="ghost"
              size="xs"
              pad="none"
              aria-label={label}
              onClick={() => setMonth((m) => (i === 0 ? addMonths(m, 1) : addYears(m, 1)))}
            >
              {i === 0 ? <IconChevronRight size="xs" /> : <IconDoubleChevronRight size="xs" />}
            </Button>
          ))}
        </Group>
      </Group>
      <Group gap="none">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="vui-calendar-weekday">
            <Text size="xs" kind="muted">
              {d}
            </Text>
          </div>
        ))}
      </Group>
      <div className="vui-calendar-grid">
        {days.map((d, i) => {
          const isSel =
            !!(selected && selectedEnd && d >= selected && d <= selectedEnd) ||
            !!(selected && !selectedEnd && isSameDay(d, selected));
          const isToday = isSameDay(d, today);
          const isCur = isSameMonth(d, month);
          const isDis = !!isDisabled(d);
          return (
            <Button
              key={i}
              isSelected={isSel}
              kind={isToday ? "bordered" : "ghost"}
              size="xs"
              isCentered
              onClick={() => handleClick(d)}
              disabled={isDis}
              className={jo(["vui-calendar-day", !isCur && "vui-calendar-day-outside"])}
              aria-label={format(d, "MMMM d, yyyy")}
              aria-selected={isSel || undefined}
            >
              {format(d, "d")}
            </Button>
          );
        })}
      </div>
    </VGroup>
  );
};
