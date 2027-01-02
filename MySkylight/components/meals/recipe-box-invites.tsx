"use client"

import { useState } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Trash2Icon } from "lucide-react"
import { toast } from "sonner"

import { useApi } from "@/hooks/use-api"
import { InviteLink } from "@/components/invite-link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface BoxInvite {
  id: string
  email: string
  box_name: string
}

/**
 * Give a relative their own recipe box. They get recipes only: nothing of this family's,
 * and you don't see inside their box.
 */
export function RecipeBoxInvites({ familyId }: { familyId: string }) {
  const api = useApi()
  const qc = useQueryClient()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const path = `/families/${familyId}/recipe-box-invites`
  const key = ["recipe-box-invites", familyId]
  const { data: invites = [] } = useQuery({
    queryKey: key,
    queryFn: () => api.get<BoxInvite[]>(path),
  })

  const create = useMutation({
    mutationFn: () => api.post<BoxInvite>(path, { box_name: name.trim(), email: email.trim() }),
    onSuccess: () => {
      setName("")
      setEmail("")
      qc.invalidateQueries({ queryKey: key })
    },
    onError: () => toast.error("Couldn't create the invite. Check the email."),
  })
  const revoke = useMutation({
    mutationFn: (id: string) => api.delete(`${path}/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
    onError: () => toast.error("Couldn't remove the invite."),
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recipe boxes for relatives</CardTitle>
        <CardDescription>
          A relative gets their own box for adding and reading recipes. They see nothing else of
          yours.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) create.mutate()
          }}
          className="flex flex-col gap-3"
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="box-name">Box name</Label>
            <Input
              id="box-name"
              required
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Grandma's kitchen"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="box-email">Their email</Label>
            <Input
              id="box-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Creating…" : "Create recipe box invite"}
          </Button>
        </form>
        {invites.length > 0 && (
          <ul className="flex flex-col gap-2">
            {invites.map((i) => (
              <li key={i.id} className="flex flex-col gap-2 rounded-xl border p-3">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{i.box_name}</p>
                    <p className="text-muted-foreground truncate text-xs">{i.email}</p>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove the invite for ${i.email}`}
                    onClick={() => revoke.mutate(i.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                <InviteLink path={`${path}/${i.id}/link`} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
