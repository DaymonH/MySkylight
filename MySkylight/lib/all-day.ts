import { addDaysYMD } from "@/lib/chores"

/**
 * All-day events are floating dates: on the wire, midnight UTC, with the end on the
 * day *after* the last day (the same rule as the backend and the calendar importers).
 * Forms show the last day itself, so convert at both edges. Never read these through
 * the local timezone, which would move the date in zones west of UTC.
 */
export function eventTimesToWire(allDay: boolean, start: string, end: string) {
  if (!allDay) {
    return { start_dt: new Date(start).toISOString(), end_dt: new Date(end).toISOString() }
  }
  return {
    start_dt: `${start.slice(0, 10)}T00:00:00.000Z`,
    end_dt: `${addDaysYMD(end.slice(0, 10), 1)}T00:00:00.000Z`,
  }
}

/** The last day (YYYY-MM-DD) an all-day event covers. */
export function allDayLastDay(startIso: string, endIso: string): string {
  const first = startIso.slice(0, 10)
  const last = addDaysYMD(endIso.slice(0, 10), -1)
  return last > first ? last : first
}
