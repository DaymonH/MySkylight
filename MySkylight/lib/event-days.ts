import { allDayLastDay } from "@/lib/all-day"
import { addDaysYMD } from "@/lib/chores"
import type { OccurrenceOut } from "@/lib/types/calendar"

/**
 * An event is on every day it touches, not only the day it starts.
 * `occurrence_date` is the first of those days; the helpers here answer the rest.
 */

const dayNumber = (ymd: string) => Date.parse(`${ymd}T00:00:00Z`) / 86_400_000

const localDay = (d: Date) =>
  dayNumber(
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
  )

const clock = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })

export function dayCount(o: OccurrenceOut): number {
  let days = 1
  if (o.all_day) {
    days = dayNumber(allDayLastDay(o.start_dt, o.end_dt)) - dayNumber(o.start_dt.slice(0, 10)) + 1
  } else {
    const start = new Date(o.start_dt)
    const end = new Date(o.end_dt)
    // An event that ends at midnight is not on the day it ends.
    if (end > start) days = localDay(new Date(end.getTime() - 1)) - localDay(start) + 1
  }
  return Math.min(Math.max(days, 1), 366)
}

export function lastDay(o: OccurrenceOut): string {
  return addDaysYMD(o.occurrence_date, dayCount(o) - 1)
}

/** Occurrences under each day they cover, in the order they were given. */
export function groupByDay(occurrences: OccurrenceOut[]): Map<string, OccurrenceOut[]> {
  const map = new Map<string, OccurrenceOut[]>()
  for (const occ of occurrences) {
    for (let i = 0, n = dayCount(occ); i < n; i++) {
      const key = addDaysYMD(occ.occurrence_date, i)
      const list = map.get(key)
      if (list) list.push(occ)
      else map.set(key, [occ])
    }
  }
  return map
}

/** The part of a timed event that falls on `ymd`, in minutes of that day. */
export function minutesOn(o: OccurrenceOut, ymd: string): { startMin: number; endMin: number } {
  const start = new Date(o.start_dt)
  const end = new Date(o.end_dt)
  const count = dayCount(o)
  const index = Math.min(Math.max(dayNumber(ymd) - dayNumber(o.occurrence_date), 0), count - 1)
  const startMin = index === 0 ? start.getHours() * 60 + start.getMinutes() : 0
  let endMin = 24 * 60
  if (index === count - 1) {
    endMin = end.getHours() * 60 + end.getMinutes()
    if (endMin === 0 && end > start) endMin = 24 * 60
  }
  // Guarantee a visible minimum slot for zero/negative-length events.
  if (!(endMin > startMin)) endMin = startMin + 30
  return { startMin, endMin }
}

/** Whether the event takes the whole of `ymd`, so it belongs with the all-day events. */
export function fillsDay(o: OccurrenceOut, ymd: string): boolean {
  if (o.all_day) return true
  if (dayCount(o) === 1) return false
  const { startMin, endMin } = minutesOn(o, ymd)
  return startMin === 0 && endMin === 24 * 60
}

/** Short time for `ymd`: "All day", the start time, or "Until …" on a later last day. */
export function timeOn(o: OccurrenceOut, ymd: string): string {
  if (fillsDay(o, ymd)) return "All day"
  if (dayCount(o) > 1 && ymd !== o.occurrence_date) return `Until ${clock(new Date(o.end_dt))}`
  return clock(new Date(o.start_dt))
}
