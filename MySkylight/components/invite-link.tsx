"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { CopyIcon, LinkIcon, Share2Icon } from "lucide-react"
import { toast } from "sonner"

import { useApi } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"

interface LinkOut {
  link: string
  can_sign_up: boolean
}

/**
 * Makes an invitation's link: one tap for the invitee creates their account and gives them
 * the access the invitation carries. The app sends no email; you send the link.
 *
 * Copy and share are a second tap on purpose: Safari refuses clipboard access once a
 * request has been awaited.
 */
export function InviteLink({
  path,
  disabled,
}: {
  /** The invitation's link endpoint. */
  path: string
  disabled?: boolean
}) {
  const api = useApi()
  const [result, setResult] = useState<LinkOut | null>(null)
  const make = useMutation({
    mutationFn: () => api.post<LinkOut>(path, { origin: window.location.origin }),
    onSuccess: setResult,
    onError: () => toast.error("Couldn't make the link. Please try again."),
  })

  if (!result) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        disabled={disabled || make.isPending}
        onClick={() => make.mutate()}
      >
        <LinkIcon /> {make.isPending ? "Making the link…" : "Get invite link"}
      </Button>
    )
  }

  const { link, can_sign_up } = result
  return (
    <div className="flex flex-col gap-2">
      <p className="bg-muted rounded-lg p-2 text-xs break-all select-all">{link}</p>
      {!can_sign_up && (
        <p className="text-muted-foreground text-xs">
          This link can&apos;t create an account by itself right now. It works if they already
          have one, or if sign-up is open.
        </p>
      )}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={() =>
            navigator.clipboard.writeText(link).then(
              () => toast.success("Link copied. Send it to them."),
              () => toast.error("Couldn't copy. Long-press the link to copy it."),
            )
          }
        >
          <CopyIcon /> Copy
        </Button>
        {"share" in navigator && (
          <Button
            size="sm"
            className="flex-1"
            // Closing the share sheet rejects; that isn't an error.
            onClick={() => void navigator.share({ url: link }).catch(() => {})}
          >
            <Share2Icon /> Send
          </Button>
        )}
      </div>
    </div>
  )
}
