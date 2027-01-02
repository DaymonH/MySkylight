"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { useApi } from "@/hooks/use-api"
import { InviteLink } from "@/components/invite-link"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface Invite {
  id: string
  email: string
}

/** Rename this recipe box, or invite someone into it. */
export function RecipeBoxShare({
  open,
  onClose,
  familyId,
  boxName,
}: {
  open: boolean
  onClose: () => void
  familyId: string
  boxName: string
}) {
  const api = useApi()
  const qc = useQueryClient()
  const [email, setEmail] = useState("")
  const [name, setName] = useState(boxName)
  const key = ["invitations", familyId]
  const { data: invites = [] } = useQuery({
    queryKey: key,
    queryFn: () => api.get<Invite[]>(`/families/${familyId}/invitations`),
    enabled: open,
  })

  const rename = useMutation({
    mutationFn: () => api.patch(`/families/${familyId}`, { name: name.trim() }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["me", "memberships"] })
      toast.success("Box renamed")
    },
    onError: () => toast.error("Couldn't rename the box."),
  })
  const create = useMutation({
    mutationFn: () =>
      api.post<Invite>(`/families/${familyId}/invitations`, { email: email.trim(), role: "adult" }),
    onSuccess: () => {
      setEmail("")
      qc.invalidateQueries({ queryKey: key })
    },
    onError: (err: unknown) => {
      const { status, message } = (err as { status?: number; message?: string }) ?? {}
      toast.error(status === 409 && message ? message : "Couldn't create the invite. Check the email.")
    },
  })
  const revoke = useMutation({
    mutationFn: (id: string) => api.delete(`/families/${familyId}/invitations/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast.error("Couldn't remove the invite."),
  })

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this recipe box</DialogTitle>
          <DialogDescription>
            Someone you invite can see, add and change every recipe in this box. Get their link
            and send it to them.
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) rename.mutate()
          }}
          className="flex flex-col gap-1.5"
        >
          <Label htmlFor="share-box-name">Box name</Label>
          <div className="flex gap-2">
            <Input
              id="share-box-name"
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Button
              type="submit"
              variant="outline"
              disabled={rename.isPending || !name.trim() || name.trim() === boxName}
            >
              Rename
            </Button>
          </div>
        </form>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            create.mutate()
          }}
          className="flex flex-col gap-1.5"
        >
          <Label htmlFor="share-email">Their email</Label>
          <div className="flex gap-2">
            <Input
              id="share-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Invite"}
            </Button>
          </div>
        </form>
        {invites.length > 0 && (
          <ul className="flex flex-col gap-2">
            {invites.map((i) => (
              <li key={i.id} className="flex flex-col gap-1.5 rounded-xl border p-3">
                <div className="flex items-center gap-2">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{i.email}</span>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove the invite for ${i.email}`}
                    onClick={() => revoke.mutate(i.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                <InviteLink path={`/families/${familyId}/invitations/${i.id}/link`} />
              </li>
            ))}
          </ul>
        )}
      </DialogContent>
    </Dialog>
  )
}
