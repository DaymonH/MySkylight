"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * A scrolling column for the wall display that says when there is more below: a
 * wall screen has no visible scrollbar to speak of. Tapping the sign scrolls down.
 */
export function ScrollHint({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const [overflows, setOverflows] = useState(false)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      // Measured against the whole column, so showing the sign's row can't flip the answer.
      setOverflows(el.scrollHeight > (host.current?.clientHeight ?? 0) + 8)
      setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 8)
    }
    check()
    el.addEventListener("scroll", check, { passive: true })
    const resize = new ResizeObserver(check)
    resize.observe(el)
    const mutate = new MutationObserver(check)
    mutate.observe(el, { childList: true, subtree: true })
    return () => {
      el.removeEventListener("scroll", check)
      resize.disconnect()
      mutate.disconnect()
    }
  }, [])

  return (
    <div ref={host} className="flex min-h-0 flex-1 flex-col">
      <div ref={ref} className={cn("thin-scrollbar min-h-0 flex-1 overflow-y-auto", className)}>
        {children}
      </div>
      {/* Its own row, so it never covers a chore. Kept (hidden) at the bottom so nothing jumps. */}
      {overflows && (
        <button
          type="button"
          onClick={() => ref.current?.scrollBy({ top: ref.current.clientHeight * 0.8, behavior: "smooth" })}
          className={cn(
            "bg-foreground text-background mx-auto mt-1 -mb-3 flex h-11 shrink-0 items-center gap-1.5 rounded-full px-5 text-base font-semibold",
            !more && "invisible",
          )}
        >
          More <ChevronDownIcon className="size-5" />
        </button>
      )}
    </div>
  )
}
