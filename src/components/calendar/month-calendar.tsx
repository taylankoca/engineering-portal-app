"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn, formatDate } from "@/lib/utils";
import { useI18n } from "@/i18n/context";
import { localeTag } from "@/i18n/translations";

const HOUR_HEIGHT = 48;
const VIEWS = ["day", "week", "month", "year"] as const;
const VIEW_STORAGE_KEY = "engineering-portal-calendar-view";

export type CalendarView = (typeof VIEWS)[number];

export type MonthCalendarItem = {
  id: number;
  title: string;
  start: string | null;
  end?: string | null;
  color?: string;
  layerId?: number | null;
  allDay?: boolean;
  description?: string | null;
  link?: string | null;
};

export type CalendarLayerOption = {
  id: number;
  title: string;
  color: string;
};

function isCalendarView(value: string | null | undefined): value is CalendarView {
  return Boolean(value && (VIEWS as readonly string[]).includes(value));
}

function readStoredView(): CalendarView {
  if (typeof window === "undefined") return "month";
  try {
    const raw = window.localStorage.getItem(VIEW_STORAGE_KEY);
    return isCalendarView(raw) ? raw : "month";
  } catch {
    return "month";
  }
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function ymd(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function sameDay(a: Date, b: Date) {
  return ymd(a) === ymd(b);
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function startOfWeek(date: Date) {
  const mondayIndex = (date.getDay() + 6) % 7;
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - mondayIndex);
  return start;
}

function weekDays(date: Date) {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

function monthCells(month: Date) {
  const first = startOfMonth(month);
  const mondayIndex = (first.getDay() + 6) % 7;
  const start = new Date(first);
  start.setDate(first.getDate() - mondayIndex);
  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

function parseLocal(value?: string | null) {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
  if (!match) return null;
  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3]),
    Number(match[4] || 0),
    Number(match[5] || 0),
    0,
    0,
  );
}

function dayKey(value?: string | null) {
  if (!value) return "";
  const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

function itemOnDay(item: MonthCalendarItem, day: Date) {
  const start = dayKey(item.start);
  if (!start) return false;
  const end = dayKey(item.end) || start;
  const key = ymd(day);
  return key >= start && key <= end;
}

function isAllDay(item: MonthCalendarItem) {
  if (item.allDay) return true;
  const start = dayKey(item.start);
  const end = dayKey(item.end) || start;
  if (!start) return false;
  if (start !== end) return true;
  return !String(item.start).match(/[T\s]\d{2}:\d{2}/);
}

function weekdayNames(tag: string, width: "short" | "narrow") {
  const monday = new Date(2026, 0, 5);
  const formatter = new Intl.DateTimeFormat(tag, { weekday: width });
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    return formatter.format(day);
  });
}

function formatTitle(date: Date, view: CalendarView, tag: string) {
  if (view === "year") return String(date.getFullYear());
  if (view === "day") {
    return date.toLocaleDateString(tag, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (view === "week") {
    const days = weekDays(date);
    const start = days[0];
    const end = days[6];
    const startLabel = start.toLocaleDateString(tag, { day: "numeric", month: "short" });
    const endLabel = end.toLocaleDateString(tag, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${startLabel} – ${endLabel}`;
  }
  return date.toLocaleDateString(tag, { month: "long", year: "numeric" });
}

function shiftDate(date: Date, view: CalendarView, delta: number) {
  const next = new Date(date);
  if (view === "day") next.setDate(next.getDate() + delta);
  if (view === "week") next.setDate(next.getDate() + delta * 7);
  if (view === "month") next.setMonth(next.getMonth() + delta);
  if (view === "year") next.setFullYear(next.getFullYear() + delta);
  return next;
}

function DayNumber({
  day,
  today,
  selected,
  muted,
  onClick,
}: {
  day: Date;
  today: Date;
  selected: Date;
  muted?: boolean;
  onClick: () => void;
}) {
  const isToday = sameDay(day, today);
  const isSelected = sameDay(day, selected);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-full text-xs",
        muted && !isToday && !isSelected && "text-muted-foreground",
        isSelected && !isToday && "bg-foreground text-background",
        isToday && "bg-red-500 text-white",
      )}
    >
      {day.getDate()}
    </button>
  );
}

function MiniMonth({
  month,
  selected,
  today,
  items,
  onMonth,
  onSelect,
}: {
  month: Date;
  selected: Date;
  today: Date;
  items: MonthCalendarItem[];
  onMonth: (month: Date) => void;
  onSelect: (day: Date) => void;
}) {
  const { t, locale } = useI18n();
  const tag = localeTag(locale);
  const letters = weekdayNames(tag, "narrow");
  const cells = monthCells(month);
  const label = month.toLocaleDateString(tag, { month: "long", year: "numeric" });

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className="rounded-md p-1 hover:bg-muted" onClick={() => onMonth(addMonths(month, -1))} aria-label={t("calendar", "previousMonth")}>
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="text-xs font-semibold capitalize">{label}</span>
        <button type="button" className="rounded-md p-1 hover:bg-muted" onClick={() => onMonth(addMonths(month, 1))} aria-label={t("calendar", "nextMonth")}>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 text-center text-[10px] text-muted-foreground">
        {letters.map((letter, index) => (
          <div key={`${letter}-${index}`} className="py-1">
            {letter}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {cells.map((day) => {
          const dots = items.filter((item) => itemOnDay(item, day)).slice(0, 3);
          return (
            <div key={ymd(day)} className="flex flex-col items-center py-0.5">
              <DayNumber
                day={day}
                today={today}
                selected={selected}
                muted={day.getMonth() !== month.getMonth()}
                onClick={() => onSelect(day)}
              />
              <span className="flex h-1 gap-0.5">
                {dots.map((item) => (
                  <span key={item.id} className="h-1 w-1 rounded-full" style={{ background: item.color || "#6c757d" }} />
                ))}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EventChip({
  item,
  className,
  onOpen,
}: {
  item: MonthCalendarItem;
  className?: string;
  onOpen: (item: MonthCalendarItem) => void;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onOpen(item);
      }}
      className={cn(
        "block w-full truncate rounded px-1 py-0.5 text-left text-[10px] text-white",
        className,
      )}
      style={{ background: item.color || "#6c757d" }}
      title={item.title}
    >
      {item.title}
    </button>
  );
}

function MonthView({
  cursor,
  selected,
  today,
  items,
  onSelectDay,
  onOpenEvent,
}: {
  cursor: Date;
  selected: Date;
  today: Date;
  items: MonthCalendarItem[];
  onSelectDay: (day: Date) => void;
  onOpenEvent: (item: MonthCalendarItem) => void;
}) {
  const cells = monthCells(cursor);
  const weekdays = weekdayNames(localeTag(useI18n().locale), "short");
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-7 border-b text-xs font-medium text-muted-foreground">
        {weekdays.map((day) => (
          <div key={day} className="px-2 py-2 text-center">
            {day}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {cells.map((day) => {
          const inMonth = day.getMonth() === cursor.getMonth();
          const dayItems = items.filter((item) => itemOnDay(item, day));
          return (
            <div
              key={ymd(day)}
              className={cn(
                "min-h-[5.5rem] border-b border-r p-1",
                !inMonth && "bg-muted/30 text-muted-foreground",
                sameDay(day, selected) && "bg-accent/40",
              )}
            >
              <div className="mb-1 flex justify-end">
                <DayNumber
                  day={day}
                  today={today}
                  selected={selected}
                  muted={!inMonth}
                  onClick={() => onSelectDay(day)}
                />
              </div>
              <div className="space-y-0.5">
                {dayItems.slice(0, 3).map((item) => (
                  <EventChip key={item.id} item={item} onOpen={onOpenEvent} />
                ))}
                {dayItems.length > 3 && (
                  <p className="px-1 text-[10px] text-muted-foreground">+{dayItems.length - 3}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DayView({
  day,
  items,
  onOpenEvent,
}: {
  day: Date;
  items: MonthCalendarItem[];
  onOpenEvent: (item: MonthCalendarItem) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const today = new Date();
  const allDay = items.filter((item) => itemOnDay(item, day) && isAllDay(item));
  const timed = items
    .filter((item) => itemOnDay(item, day) && !isAllDay(item))
    .map((item) => {
      const start = parseLocal(item.start) || day;
      const end = parseLocal(item.end) || start;
      const startMin = sameDay(start, day) ? start.getHours() * 60 + start.getMinutes() : 0;
      const endMin = sameDay(end, day) ? Math.max(end.getHours() * 60 + end.getMinutes(), startMin + 30) : 24 * 60;
      return { item, startMin, endMin };
    })
    .sort((a, b) => a.startMin - b.startMin);

  const placed = timed.map((entry) => {
    const overlapping = timed.filter(
      (other) => other.startMin < entry.endMin && entry.startMin < other.endMin,
    );
    const column = overlapping.findIndex((other) => other.item.id === entry.item.id);
    return { ...entry, column: Math.max(column, 0), columns: Math.max(overlapping.length, 1) };
  });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const now = new Date();
    const hour = sameDay(day, now) ? now.getHours() : 8;
    scroller.scrollTop = Math.max(0, hour * HOUR_HEIGHT - scroller.clientHeight / 3);
  }, [day]);

  const nowMin = today.getHours() * 60 + today.getMinutes();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {allDay.length > 0 && (
        <div className="space-y-1 border-b px-3 py-2">
          {allDay.map((item) => (
            <EventChip
              key={item.id}
              item={item}
              className="px-2 py-1 text-xs"
              onOpen={onOpenEvent}
            />
          ))}
        </div>
      )}
      <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative" style={{ height: 24 * HOUR_HEIGHT }}>
          {Array.from({ length: 24 }, (_, hour) => (
            <div key={hour} data-hour={hour} className="flex border-b" style={{ height: HOUR_HEIGHT }}>
              <div className="w-14 shrink-0 pr-2 text-right text-[10px] text-muted-foreground">
                {pad(hour)}:00
              </div>
              <div className="flex-1 border-l" />
            </div>
          ))}
          {sameDay(day, today) && (
            <div
              className="pointer-events-none absolute right-0 left-14 border-t-2 border-red-500"
              style={{ top: (nowMin / (24 * 60)) * 24 * HOUR_HEIGHT }}
            />
          )}
          {placed.map(({ item, startMin, endMin, column, columns }) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenEvent(item)}
              className="absolute overflow-hidden rounded px-1.5 py-0.5 text-left text-[11px] text-white"
              style={{
                top: (startMin / (24 * 60)) * 24 * HOUR_HEIGHT,
                height: Math.max(((endMin - startMin) / (24 * 60)) * 24 * HOUR_HEIGHT, 22),
                left: `calc(3.5rem + ${column} * ((100% - 3.5rem) / ${columns}))`,
                width: `calc((100% - 3.5rem) / ${columns} - 4px)`,
                background: item.color || "#6c757d",
              }}
              title={item.title}
            >
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeekView({
  cursor,
  selected,
  today,
  items,
  onSelectDay,
  onOpenEvent,
}: {
  cursor: Date;
  selected: Date;
  today: Date;
  items: MonthCalendarItem[];
  onSelectDay: (day: Date) => void;
  onOpenEvent: (item: MonthCalendarItem) => void;
}) {
  const { locale } = useI18n();
  const tag = localeTag(locale);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const days = weekDays(cursor);
  const allDayByDay = days.map((day) =>
    items.filter((item) => itemOnDay(item, day) && isAllDay(item))
  );
  const hasAllDay = allDayByDay.some((list) => list.length > 0);

  const timedByDay = days.map((day) => {
    const timed = items
      .filter((item) => itemOnDay(item, day) && !isAllDay(item))
      .map((item) => {
        const start = parseLocal(item.start) || day;
        const end = parseLocal(item.end) || start;
        const startMin = sameDay(start, day) ? start.getHours() * 60 + start.getMinutes() : 0;
        const endMin = sameDay(end, day)
          ? Math.max(end.getHours() * 60 + end.getMinutes(), startMin + 30)
          : 24 * 60;
        return { item, startMin, endMin };
      })
      .sort((a, b) => a.startMin - b.startMin);

    return timed.map((entry) => {
      const overlapping = timed.filter(
        (other) => other.startMin < entry.endMin && entry.startMin < other.endMin
      );
      const column = overlapping.findIndex((other) => other.item.id === entry.item.id);
      return { ...entry, column: Math.max(column, 0), columns: Math.max(overlapping.length, 1) };
    });
  });

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const now = new Date();
    const inWeek = days.some((day) => sameDay(day, now));
    const hour = inWeek ? now.getHours() : 8;
    scroller.scrollTop = Math.max(0, hour * HOUR_HEIGHT - scroller.clientHeight / 3);
  }, [cursor]);

  const nowMin = today.getHours() * 60 + today.getMinutes();
  const todayInWeek = days.some((day) => sameDay(day, today));

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b">
        <div />
        {days.map((day) => {
          const isToday = sameDay(day, today);
          const isSelected = sameDay(day, selected);
          return (
            <button
              key={ymd(day)}
              type="button"
              onClick={() => onSelectDay(day)}
              className={cn(
                "flex flex-col items-center gap-1 border-l px-1 py-2 text-center hover:bg-muted/50",
                isSelected && "bg-accent/40"
              )}
            >
              <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                {day.toLocaleDateString(tag, { weekday: "short" })}
              </span>
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold",
                  isSelected && !isToday && "bg-foreground text-background",
                  isToday && "bg-red-500 text-white"
                )}
              >
                {day.getDate()}
              </span>
            </button>
          );
        })}
      </div>

      {hasAllDay && (
        <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b">
          <div className="px-1 py-2 text-right text-[10px] text-muted-foreground" />
          {allDayByDay.map((list, index) => (
            <div key={ymd(days[index])} className="space-y-0.5 border-l px-1 py-1">
              {list.slice(0, 3).map((item) => (
                <EventChip key={item.id} item={item} onOpen={onOpenEvent} />
              ))}
              {list.length > 3 && (
                <p className="px-1 text-[10px] text-muted-foreground">+{list.length - 3}</p>
              )}
            </div>
          ))}
        </div>
      )}

      <div ref={scrollerRef} className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative" style={{ height: 24 * HOUR_HEIGHT }}>
          {Array.from({ length: 24 }, (_, hour) => (
            <div
              key={hour}
              className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b"
              style={{ height: HOUR_HEIGHT }}
            >
              <div className="pr-2 text-right text-[10px] text-muted-foreground">{pad(hour)}:00</div>
              {days.map((day) => (
                <div key={`${ymd(day)}-${hour}`} className="border-l" />
              ))}
            </div>
          ))}

          {todayInWeek && (
            <div
              className="pointer-events-none absolute right-0 left-14 border-t-2 border-red-500"
              style={{ top: (nowMin / (24 * 60)) * 24 * HOUR_HEIGHT }}
            />
          )}

          {timedByDay.map((placed, dayIndex) =>
            placed.map(({ item, startMin, endMin, column, columns }) => (
              <button
                key={`${ymd(days[dayIndex])}-${item.id}`}
                type="button"
                onClick={() => onOpenEvent(item)}
                className="absolute overflow-hidden rounded px-1 py-0.5 text-left text-[10px] text-white"
                style={{
                  top: (startMin / (24 * 60)) * 24 * HOUR_HEIGHT,
                  height: Math.max(((endMin - startMin) / (24 * 60)) * 24 * HOUR_HEIGHT, 18),
                  left: `calc(3.5rem + ${dayIndex} * ((100% - 3.5rem) / 7) + ${column} * (((100% - 3.5rem) / 7) / ${columns}))`,
                  width: `calc(((100% - 3.5rem) / 7) / ${columns} - 3px)`,
                  background: item.color || "#6c757d",
                }}
                title={item.title}
              >
                {item.title}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function YearView({
  year,
  selected,
  today,
  items,
  onSelectDay,
  onSelectMonth,
}: {
  year: number;
  selected: Date;
  today: Date;
  items: MonthCalendarItem[];
  onSelectDay: (day: Date) => void;
  onSelectMonth: (month: Date) => void;
}) {
  const { locale } = useI18n();
  const tag = localeTag(locale);
  const letters = weekdayNames(tag, "narrow");
  return (
    <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 12 }, (_, monthIndex) => {
        const month = new Date(year, monthIndex, 1);
        const cells = monthCells(month);
        return (
          <div key={monthIndex}>
            <button
              type="button"
              className="mb-1 text-sm font-semibold capitalize hover:text-primary"
              onClick={() => onSelectMonth(month)}
            >
              {month.toLocaleDateString(tag, { month: "long" })}
            </button>
            <div className="grid grid-cols-7 text-center text-[10px] text-muted-foreground">
              {letters.map((letter, index) => (
                <div key={`${monthIndex}-${letter}-${index}`}>{letter}</div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {cells.map((day) => {
                const inMonth = day.getMonth() === monthIndex;
                const hasEvent = inMonth && items.some((item) => itemOnDay(item, day));
                return (
                  <button
                    key={ymd(day)}
                    type="button"
                    disabled={!inMonth}
                    onClick={() => onSelectDay(day)}
                    className={cn(
                      "mx-auto flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                      !inMonth && "invisible",
                      sameDay(day, selected) && !sameDay(day, today) && "bg-foreground text-background",
                      sameDay(day, today) && "bg-red-500 text-white",
                      hasEvent && !sameDay(day, today) && !sameDay(day, selected) && "font-semibold text-primary",
                    )}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function MonthCalendar({
  items,
  layers,
}: {
  items: MonthCalendarItem[];
  layers?: CalendarLayerOption[];
}) {
  const { t, locale } = useI18n();
  const tag = localeTag(locale);
  const today = useMemo(() => new Date(), []);
  const [view, setView] = useState<CalendarView>("month");
  const [viewReady, setViewReady] = useState(false);
  const [selected, setSelected] = useState(() => new Date());
  const [miniMonth, setMiniMonth] = useState(() => startOfMonth(new Date()));
  const [hidden, setHidden] = useState<Record<number, boolean>>({});
  const [activeEvent, setActiveEvent] = useState<MonthCalendarItem | null>(null);

  useEffect(() => {
    setView(readStoredView());
    setViewReady(true);
  }, []);

  useEffect(() => {
    if (!viewReady) return;
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, view);
    } catch {
      // ignore quota / private mode
    }
  }, [view, viewReady]);

  const visibleItems = items.filter((item) => item.layerId == null || !hidden[item.layerId]);
  const activeLayerTitle =
    activeEvent?.layerId != null
      ? layers?.find((layer) => layer.id === activeEvent.layerId)?.title
      : null;

  const chooseDay = (day: Date, nextView?: CalendarView) => {
    setSelected(day);
    setMiniMonth(startOfMonth(day));
    if (nextView) setView(nextView);
  };

  const move = (delta: number) => {
    const next = shiftDate(selected, view, delta);
    setSelected(next);
    setMiniMonth(startOfMonth(next));
  };

  return (
    <div className="flex min-h-[720px] flex-col overflow-hidden rounded-xl border bg-background lg:flex-row">
      <aside className="w-full shrink-0 border-b bg-muted/20 p-3 lg:w-[240px] lg:border-r lg:border-b-0">
        <MiniMonth
          month={miniMonth}
          selected={selected}
          today={today}
          items={visibleItems}
          onMonth={setMiniMonth}
          onSelect={(day) => chooseDay(day)}
        />
        {layers && layers.length > 0 && (
          <div className="mt-4 space-y-1 border-t pt-3">
            <p className="px-2 pb-1 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {t("calendar", "calendars")}
            </p>
            {layers.map((layer) => {
              const checked = !hidden[layer.id];
              return (
                <button
                  key={layer.id}
                  type="button"
                  role="checkbox"
                  aria-checked={checked}
                  onClick={() => setHidden((prev) => ({ ...prev, [layer.id]: !prev[layer.id] }))}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted"
                >
                  <span
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[4px] border text-white"
                    style={
                      checked
                        ? { background: layer.color, borderColor: layer.color }
                        : { borderColor: layer.color }
                    }
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  <span className="truncate">{layer.title}</span>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b px-3 py-2">
          <Button variant="outline" size="sm" onClick={() => chooseDay(new Date())}>
            {t("calendar", "today")}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => move(-1)} aria-label={t("calendar", "previous")}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => move(1)} aria-label={t("calendar", "next")}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <h2 className="min-w-0 flex-1 truncate text-lg font-semibold capitalize">
            {formatTitle(selected, view, tag)}
          </h2>
          <div className="inline-flex rounded-lg bg-muted p-0.5">
            {VIEWS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setView(option)}
                className={cn(
                  "rounded-md px-3 py-1 text-sm",
                  view === option ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
                )}
              >
                {t("calendar", option)}
              </button>
            ))}
          </div>
        </div>

        {view === "month" && (
          <MonthView
            cursor={startOfMonth(selected)}
            selected={selected}
            today={today}
            items={visibleItems}
            onSelectDay={(day) => chooseDay(day, "day")}
            onOpenEvent={setActiveEvent}
          />
        )}
        {view === "week" && (
          <WeekView
            cursor={selected}
            selected={selected}
            today={today}
            items={visibleItems}
            onSelectDay={(day) => chooseDay(day, "day")}
            onOpenEvent={setActiveEvent}
          />
        )}
        {view === "day" && (
          <DayView day={selected} items={visibleItems} onOpenEvent={setActiveEvent} />
        )}
        {view === "year" && (
          <YearView
            year={selected.getFullYear()}
            selected={selected}
            today={today}
            items={visibleItems}
            onSelectDay={(day) => chooseDay(day, "day")}
            onSelectMonth={(month) => chooseDay(month, "month")}
          />
        )}
      </section>

      <Dialog open={!!activeEvent} onOpenChange={(open) => !open && setActiveEvent(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{activeEvent?.title || t("calendar", "eventDetail")}</DialogTitle>
          </DialogHeader>
          {activeEvent && (
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ background: activeEvent.color || "#6c757d" }}
                />
                <span className="text-muted-foreground">
                  {activeLayerTitle || t("calendar", "eventDetail")}
                </span>
              </div>
              <p>
                <span className="text-muted-foreground">{t("fields", "date")}: </span>
                {activeEvent.allDay || isAllDay(activeEvent)
                  ? `${formatDate(dayKey(activeEvent.start) || activeEvent.start)} · ${t("calendar", "allDay")}`
                  : formatDate(activeEvent.start)}
              </p>
              <p className="whitespace-pre-wrap">
                {activeEvent.description?.trim() || t("calendar", "noDescription")}
              </p>
            </div>
          )}
          <DialogFooter>
            {activeEvent?.link ? (
              <Button asChild>
                <Link href={activeEvent.link} onClick={() => setActiveEvent(null)}>
                  <ExternalLink className="mr-1 h-4 w-4" />
                  {t("calendar", "openRelated")}
                </Link>
              </Button>
            ) : null}
            <Button type="button" variant="outline" onClick={() => setActiveEvent(null)}>
              {t("common", "close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
