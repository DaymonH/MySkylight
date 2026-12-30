import { useRef } from "react"

/**
 * Our sheets and dialogs are opened from state, not from a Radix `Trigger`, so
 * Radix has nothing to hand focus back to and it lands on `<body>`. Remember what
 * had focus when the content opened and go back there on close.
 */
export function useReturnFocus() {
  const opener = useRef<HTMLElement | null>(null)
  return {
    onOpenAutoFocus: () => {
      const el = document.activeElement
      opener.current = el instanceof HTMLElement && el !== document.body ? el : null
    },
    onCloseAutoFocus: (e: Event) => {
      // Gone by now (e.g. a menu item): leave Radix's own behaviour alone.
      if (!opener.current?.isConnected) return
      e.preventDefault()
      opener.current.focus()
    },
  }
}
