export const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export type WeekdayLabel = (typeof weekdayLabels)[number];

export type WeekCalendarDay = {
  label: WeekdayLabel;
  dateKey: string;
  dayNumber: number;
  isToday: boolean;
  isPlanned: boolean;
};

function toDate(value: Date | string | number) {
  return value instanceof Date ? value : new Date(value);
}

function toLocalShiftedDate(value: Date | string | number, timeZoneOffsetMinutes?: number) {
  const date = toDate(value);
  const offset = timeZoneOffsetMinutes ?? date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000);
}

function parseDateKey(dateKey: string) {
  return new Date(`${dateKey}T00:00:00.000Z`);
}

export function getLocalDateKey(value: Date | string | number, timeZoneOffsetMinutes?: number) {
  return toLocalShiftedDate(value, timeZoneOffsetMinutes).toISOString().slice(0, 10);
}

export function addDaysToDateKey(dateKey: string, days: number) {
  const next = parseDateKey(dateKey);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function getStartOfWeekDateKey(value: Date | string | number, timeZoneOffsetMinutes?: number) {
  const localDate = parseDateKey(getLocalDateKey(value, timeZoneOffsetMinutes));
  const weekday = localDate.getUTCDay() || 7;
  localDate.setUTCDate(localDate.getUTCDate() - weekday + 1);
  return localDate.toISOString().slice(0, 10);
}

export function buildCurrentWeekCalendar(
  value: Date | string | number,
  plannedDays: WeekdayLabel[] = [],
  timeZoneOffsetMinutes?: number
): WeekCalendarDay[] {
  const todayKey = getLocalDateKey(value, timeZoneOffsetMinutes);
  const startOfWeek = getStartOfWeekDateKey(value, timeZoneOffsetMinutes);

  return weekdayLabels.map((label, index) => {
    const dateKey = addDaysToDateKey(startOfWeek, index);
    return {
      label,
      dateKey,
      dayNumber: Number(dateKey.slice(-2)),
      isToday: dateKey === todayKey,
      isPlanned: plannedDays.includes(label)
    };
  });
}

export function formatSessionDate(value: Date | string | number, locale = "en-US") {
  return new Intl.DateTimeFormat(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(toDate(value));
}
