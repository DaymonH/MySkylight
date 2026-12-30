"use client"

import { useEffect, useRef } from "react"
import { CloudOffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** The parts of a TanStack Query result the load state needs. */
interface Loadable {
  data: unknown
  isError: boolean
  fetchStatus: "fetching" | "paused" | "idle"
  refetch: () => unknown
}

/**
 * What a screen knows about the data it needs. Only queries with **nothing to
 * show** count: a failed background refetch keeps the last good data on screen.
 *
 * An empty state is only true once `waiting` and `failed` are both false —
 * never render "No chores" from a default `[]`.
 */
export function loadState(...queries: Loadable[]) {
  const missing = queries.filter((q) => q.data === undefined)
  const offline = missing.some((q) => q.fetchStatus === "paused")
  const failed = offline || missing.some((q) => q.isError)
  return {
    waiting: missing.length > 0 && !failed,
    failed,
    offline,
    retry: () => missing.forEach((q) => void q.refetch()),
  }
}

/** How often the wall retries by itself. Nobody stands there to press the button. */
const WALL_RETRY_MS = 30_000

export function LoadError({
  what,
  offline,
  onRetry,
  className,
}: {
  /** Completes "Couldn't load …", e.g. "your chores". */
  what: string
  offline?: boolean
  onRetry: () => void
  className?: string
}) {
  const retry = useRef(onRetry)
  useEffect(() => {
    retry.current = onRetry
  })
  useEffect(() => {
    if (document.documentElement.dataset.surface !== "device") return
    const id = setInterval(() => retry.current(), WALL_RETRY_MS)
    return () => clearInterval(id)
  }, [])

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center gap-3 p-6 text-center",
        className,
      )}
    >
      <CloudOffIcon className="size-8 text-muted-foreground" aria-hidden />
      <p className="text-lg font-medium">
        {offline ? "You're offline" : `Couldn't load ${what}`}
      </p>
      <Button variant="outline" className="h-11 px-5" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
