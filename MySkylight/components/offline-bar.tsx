"use client"

import { useSyncExternalStore } from "react"
import { onlineManager, useMutationState } from "@tanstack/react-query"
import { CloudOffIcon } from "lucide-react"

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange)

export function useOnline() {
  return useSyncExternalStore(subscribe, () => onlineManager.isOnline(), () => true)
}

/**
 * Says when there is no network, and how many changes are waiting for it. Changes
 * made offline are held in memory, so they are lost if the app is closed first.
 */
export function OfflineBar() {
  const online = useOnline()
  const waiting = useMutationState({ filters: { predicate: (m) => m.state.isPaused } }).length
  if (online) return null
  return (
    <p
      role="status"
      className="bg-muted flex shrink-0 items-center justify-center gap-2 border-b px-4 py-1.5 text-center text-sm font-medium"
    >
      <CloudOffIcon className="size-4 shrink-0" />
      {waiting === 0
        ? "Offline"
        : `Offline · ${waiting} ${waiting === 1 ? "change" : "changes"} waiting. Keep the app open.`}
    </p>
  )
}
