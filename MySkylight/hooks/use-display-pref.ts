"use client"

import { useCallback, useSyncExternalStore } from "react"
import { DISPLAY_PREFS } from "@/lib/display-prefs"

const CHANGE_EVENT = "skylight:display-changed"

/** A per-device display choice (look, wall text size): stored, applied to <html>, shared by all readers. */
export function useDisplayPref(name: keyof typeof DISPLAY_PREFS) {
  const { key, attr, ids } = DISPLAY_PREFS[name]

  const read = useCallback(() => {
    const v = localStorage.getItem(key)
    return (ids as string[]).includes(v ?? "") ? (v as string) : ids[0]
  }, [key, ids])

  const subscribe = useCallback(
    (onChange: () => void) => {
      // "storage" fires in other tabs; CHANGE_EVENT covers this one.
      const onStorage = (e: StorageEvent) => {
        if (e.key !== key) return
        document.documentElement.setAttribute(attr, read())
        onChange()
      }
      window.addEventListener(CHANGE_EVENT, onChange)
      window.addEventListener("storage", onStorage)
      return () => {
        window.removeEventListener(CHANGE_EVENT, onChange)
        window.removeEventListener("storage", onStorage)
      }
    },
    [key, attr, read],
  )

  const value = useSyncExternalStore(subscribe, read, () => ids[0] as string)

  const set = useCallback(
    (id: string) => {
      localStorage.setItem(key, id)
      document.documentElement.setAttribute(attr, id)
      window.dispatchEvent(new Event(CHANGE_EVENT))
    },
    [key, attr],
  )

  return [value, set] as const
}
