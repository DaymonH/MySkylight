"use client"

import { useUser } from "@clerk/nextjs"
import { useQuery } from "@tanstack/react-query"
import { useApi } from "@/hooks/use-api"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { Loader2Icon } from "lucide-react"
import { CalendarView } from "@/components/calendar/calendar-view"
import { LoadError, loadState } from "@/components/load-state"

interface MeResponse {
  id: string
  email: string
  first_name: string | null
}

interface MembershipResponse {
  id: string
  family_id: string
  role: "owner" | "adult" | "child" | "viewer"
}

export default function AppHomePage() {
  const { user, isLoaded } = useUser()
  const api = useApi()
  const router = useRouter()

  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<MeResponse>("/me"),
    enabled: isLoaded && !!user,
  })

  const membershipsQuery = useQuery({
    queryKey: ["me", "memberships"],
    queryFn: () => api.get<MembershipResponse[]>("/me/memberships"),
    enabled: !!meQuery.data,
  })

  const familyId = membershipsQuery.data?.[0]?.family_id

  // Onboarding is only for a user the server says has no family. A failed
  // request is not that: the backend creates the user on first contact, so
  // sending an error here would offer a second family to an existing one.
  const hasNoFamily =
    membershipsQuery.data?.length === 0 && !membershipsQuery.isFetching && !membershipsQuery.isError
  useEffect(() => {
    if (hasNoFamily) router.push("/app/onboarding")
  }, [hasNoFamily, router])

  // `memberships` waits on `me`, so ask about it only once `me` has answered.
  const load = loadState(meQuery.data ? membershipsQuery : meQuery)

  if (isLoaded && !familyId && load.failed) {
    return (
      <LoadError className="flex-1" what="your calendar" offline={load.offline} onRetry={load.retry} />
    )
  }

  if (!isLoaded || !familyId) {
    return (
      <div className="text-muted-foreground flex flex-1 items-center justify-center gap-2 text-sm">
        <Loader2Icon className="size-4 animate-spin" />
        Loading your calendar…
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <CalendarView familyId={familyId} defaultView="schedule" storageKey="skylight:view:app:v2" surface="app" />
    </div>
  )
}
