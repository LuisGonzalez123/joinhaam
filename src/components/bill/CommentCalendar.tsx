"use client";

import { useEffect, useMemo, useState } from "react";
import { todayKey, type CalendarDayView } from "@/lib/heyhaam/comments";
import { hoursLeftLabel } from "@/lib/heyhaam/fyp";

type CommentCalendarProps = {
  days: CalendarDayView[];
  selectedDay: string;
  expanded: boolean;
  onToggleExpanded: () => void;
  onSelectDay: (day: string) => void;
  /** Optional end-of-day ISO for a more accurate “Xh left” countdown. */
  dayEndsAt?: string | null;
};

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;
const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
] as const;

function parseDayKey(day: string): Date | null {
  const parts = day.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => !n)) return null;
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
}

function toDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfWeek(date: Date): Date {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function monthTitle(month: Date): string {
  return `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
}

type CellModel = {
  key: string;
  dayNumber: number;
  inMonth: boolean;
  hasActivity: boolean;
  isToday: boolean;
  isSelected: boolean;
  enabled: boolean;
};

function buildWeekCells(
  anchor: Date,
  activity: Map<string, CalendarDayView>,
  selectedDay: string,
): CellModel[] {
  const start = startOfWeek(anchor);
  const today = todayKey();
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + i,
    );
    const key = toDayKey(date);
    const hasActivity = (activity.get(key)?.count ?? 0) > 0;
    const isToday = key === today;
    return {
      key,
      dayNumber: date.getDate(),
      inMonth: true,
      hasActivity,
      isToday,
      isSelected: key === selectedDay,
      enabled: hasActivity || isToday,
    };
  });
}

function buildMonthCells(
  month: Date,
  activity: Map<string, CalendarDayView>,
  selectedDay: string,
): CellModel[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leading = first.getDay();
  const total = Math.ceil((leading + daysInMonth) / 7) * 7;
  const today = todayKey();

  return Array.from({ length: total }, (_, i) => {
    const dayNumber = i - leading + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      return {
        key: `blank-${i}`,
        dayNumber: 0,
        inMonth: false,
        hasActivity: false,
        isToday: false,
        isSelected: false,
        enabled: false,
      };
    }
    const key = toDayKey(new Date(year, monthIndex, dayNumber));
    const hasActivity = (activity.get(key)?.count ?? 0) > 0;
    const isToday = key === today;
    return {
      key,
      dayNumber,
      inMonth: true,
      hasActivity,
      isToday,
      isSelected: key === selectedDay,
      enabled: hasActivity || isToday,
    };
  });
}

function DayCell({
  cell,
  interactive,
  onSelect,
}: {
  cell: CellModel;
  interactive: boolean;
  onSelect: (day: string) => void;
}) {
  if (!cell.inMonth || cell.dayNumber < 1) {
    return <div className="comment-cal__cell comment-cal__cell--blank" />;
  }

  const className = [
    "comment-cal__cell",
    cell.isSelected ? "is-selected" : "",
    cell.isToday ? "is-today" : "",
    cell.hasActivity ? "has-activity" : "",
    cell.enabled ? "is-enabled" : "is-idle",
  ]
    .filter(Boolean)
    .join(" ");

  const body = (
    <>
      <span className="comment-cal__num">{cell.dayNumber}</span>
      {cell.hasActivity || cell.isToday ? (
        <span className="comment-cal__dot" aria-hidden />
      ) : (
        <span className="comment-cal__dot comment-cal__dot--empty" aria-hidden />
      )}
    </>
  );

  if (!interactive) {
    return (
      <div className={className} aria-hidden>
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={className}
      disabled={!cell.enabled}
      aria-pressed={cell.isSelected}
      aria-label={cell.key}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(cell.key);
      }}
    >
      {body}
    </button>
  );
}

/**
 * Shared thread calendar: full-width week strip with arrows;
 * expand handle opens the month grid.
 */
export function CommentCalendar({
  days,
  selectedDay,
  expanded,
  onToggleExpanded,
  onSelectDay,
  dayEndsAt = null,
}: CommentCalendarProps) {
  const selectedDate = useMemo(
    () => parseDayKey(selectedDay) ?? new Date(),
    [selectedDay],
  );
  const [weekAnchor, setWeekAnchor] = useState(selectedDate);
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
  );

  useEffect(() => {
    setWeekAnchor(selectedDate);
    setVisibleMonth(
      new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1),
    );
  }, [selectedDate]);

  const activity = useMemo(() => {
    const map = new Map<string, CalendarDayView>();
    for (const day of days) map.set(day.date, day);
    return map;
  }, [days]);

  const weekCells = useMemo(
    () => buildWeekCells(weekAnchor, activity, selectedDay),
    [weekAnchor, activity, selectedDay],
  );

  const monthCells = useMemo(
    () => buildMonthCells(visibleMonth, activity, selectedDay),
    [visibleMonth, activity, selectedDay],
  );

  const weekMonthLabel = monthTitle(
    new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), 1),
  );

  const today = todayKey();

  const todayStatusLabel = useMemo(() => {
    const left = hoursLeftLabel(dayEndsAt);
    return left ? `today · ${left}` : "today";
  }, [dayEndsAt]);

  function shiftWeek(delta: number) {
    setWeekAnchor((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth(), prev.getDate());
      next.setDate(next.getDate() + delta * 7);
      return next;
    });
  }

  function shiftMonth(delta: number) {
    setVisibleMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1),
    );
  }

  function handleSelect(day: string) {
    const parsed = parseDayKey(day);
    if (parsed) {
      setWeekAnchor(parsed);
      setVisibleMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
    }
    onSelectDay(day);
  }

  function goToToday(event?: { stopPropagation: () => void }) {
    event?.stopPropagation();
    handleSelect(today);
  }

  function openMonth() {
    if (!expanded) onToggleExpanded();
  }

  function selectFromWeek(day: string) {
    handleSelect(day);
    openMonth();
  }

  function selectFromMonth(day: string) {
    handleSelect(day);
    if (expanded) onToggleExpanded();
  }

  function closeMonth() {
    if (expanded) onToggleExpanded();
  }

  if (!expanded) {
    return (
      <div className="comment-cal comment-cal--week" aria-label="week calendar">
        <div
          className="comment-cal__panel comment-cal__panel--week"
          role="button"
          tabIndex={0}
          aria-expanded={false}
          aria-label="Open full comment calendar"
          onClick={openMonth}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openMonth();
            }
          }}
        >
          <div className="comment-cal__meta">
            <p className="comment-cal__month">{weekMonthLabel}</p>
            <button
              type="button"
              className="comment-cal__status comment-cal__status--btn"
              aria-label="Go to today"
              onClick={(event) => {
                event.stopPropagation();
                goToToday();
              }}
            >
              {todayStatusLabel}
            </button>
          </div>

          <div className="comment-cal__frame">
            <button
              type="button"
              className="comment-cal__chevron"
              aria-label="Previous week"
              onClick={(event) => {
                event.stopPropagation();
                shiftWeek(-1);
              }}
            >
              ‹
            </button>

            <div className="comment-cal__frame-body">
              <div className="comment-cal__weekdays" aria-hidden>
                {WEEKDAYS.map((label, index) => (
                  <span
                    key={`${label}-${index}`}
                    className="comment-cal__weekday"
                  >
                    {label}
                  </span>
                ))}
              </div>
              <div className="comment-cal__grid comment-cal__grid--week">
                {weekCells.map((cell) => (
                  <DayCell
                    key={cell.key}
                    cell={cell}
                    interactive
                    onSelect={selectFromWeek}
                  />
                ))}
              </div>
            </div>

            <button
              type="button"
              className="comment-cal__chevron"
              aria-label="Next week"
              onClick={(event) => {
                event.stopPropagation();
                shiftWeek(1);
              }}
            >
              ›
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="comment-cal comment-cal--month is-expanded"
      aria-label="comment calendar"
    >
      <div
        className="comment-cal__panel comment-cal__panel--month"
        role="button"
        tabIndex={0}
        aria-expanded
        aria-label="Collapse to week view"
        onClick={closeMonth}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            closeMonth();
          }
        }}
      >
        <div className="comment-cal__meta">
          <p className="comment-cal__month">{monthTitle(visibleMonth)}</p>
          <button
            type="button"
            className="comment-cal__status comment-cal__status--btn"
            aria-label="Go to today"
            onClick={goToToday}
          >
            {todayStatusLabel}
          </button>
        </div>

        <div className="comment-cal__frame">
          <button
            type="button"
            className="comment-cal__chevron"
            aria-label="Previous month"
            onClick={(event) => {
              event.stopPropagation();
              shiftMonth(-1);
            }}
          >
            ‹
          </button>

          <div className="comment-cal__frame-body">
            <div className="comment-cal__weekdays" aria-hidden>
              {WEEKDAYS.map((label, index) => (
                <span key={`${label}-${index}`} className="comment-cal__weekday">
                  {label}
                </span>
              ))}
            </div>
            <div className="comment-cal__grid comment-cal__grid--month">
              {monthCells.map((cell) => (
                <DayCell
                  key={cell.key}
                  cell={cell}
                  interactive
                  onSelect={selectFromMonth}
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            className="comment-cal__chevron"
            aria-label="Next month"
            onClick={(event) => {
              event.stopPropagation();
              shiftMonth(1);
            }}
          >
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
