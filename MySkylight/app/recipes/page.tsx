"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useUser } from "@clerk/nextjs"
import { useQuery } from "@tanstack/react-query"
import { Loader2Icon, PlusIcon, SparklesIcon, UserPlusIcon } from "lucide-react"
import { toast } from "sonner"

import { useApi } from "@/hooks/use-api"
import { useRealtime } from "@/hooks/use-realtime"
import { useRecipes, useUpdateRecipe } from "@/hooks/use-meals"
import { LoadError, loadState } from "@/components/load-state"
import { RecipeBoxShare } from "@/components/meals/recipe-box-share"
import { RecipeDetailSheet } from "@/components/meals/recipe-detail-sheet"
import { RecipeEditor } from "@/components/meals/recipe-editor"
import { RecipeImportDialog } from "@/components/meals/recipe-import-dialog"
import { RecipeLibrary } from "@/components/meals/recipe-library"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { homeMemberships, recipeBoxes, type Membership } from "@/lib/memberships"
import type { RecipeOut } from "@/lib/types/meal"

const COLUMN = "thin-scrollbar mx-auto flex w-full max-w-3xl flex-col gap-4 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0"

function Spinner() {
  return (
    <div className="text-muted-foreground flex flex-1 items-center justify-center gap-2 text-sm">
      <Loader2Icon className="size-4 animate-spin" /> Loading your recipes…
    </div>
  )
}

function RecipesInner() {
  const api = useApi()
  const { user, isLoaded } = useUser()
  const router = useRouter()
  const wanted = useSearchParams().get("box")

  // `me` first: the backend creates the user on first contact.
  const meQuery = useQuery({
    queryKey: ["me"],
    queryFn: () => api.get<{ id: string }>("/me"),
    enabled: isLoaded && !!user,
  })
  const membershipsQuery = useQuery({
    queryKey: ["me", "memberships"],
    queryFn: () => api.get<Membership[]>("/me/memberships"),
    enabled: !!meQuery.data,
  })
  const load = loadState(meQuery.data ? membershipsQuery : meQuery)

  if (load.failed) {
    return <LoadError className="flex-1" what="your recipes" offline={load.offline} onRetry={load.retry} />
  }
  if (!membershipsQuery.data) return <Spinner />

  const boxes = recipeBoxes(membershipsQuery.data)
  const homeId = homeMemberships(membershipsQuery.data)[0]?.family_id
  const box = boxes.find((b) => b.family_id === wanted) ?? boxes[0]

  if (!box) {
    // Still refetching right after accepting an invite: don't flash "no box".
    return membershipsQuery.isFetching ? <Spinner /> : <NoBox homeId={homeId} />
  }

  return (
    <RecipeBox
      key={box.family_id}
      box={box}
      boxes={boxes}
      hasHome={!!homeId}
      onSwitch={(id) => router.replace(`/recipes?box=${id}`)}
    />
  )
}

/** Boxes come from invite links, so there is nothing to create here. */
function NoBox({ homeId }: { homeId: string | undefined }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <h1 className="font-heading text-xl font-semibold tracking-tight">No recipe box yet</h1>
      <p className="text-muted-foreground max-w-sm text-sm">
        {homeId
          ? "Your own recipes are under Meals. To give a relative a box, invite them from the Invitations page."
          : "Open the invite link you were sent. If it has expired, ask for a new one."}
      </p>
      {homeId && (
        <Button asChild>
          <Link href={`/app/family/${homeId}/invitations`}>Invite a relative</Link>
        </Button>
      )}
    </div>
  )
}

function RecipeBox({
  box,
  boxes,
  hasHome,
  onSwitch,
}: {
  box: Membership
  boxes: Membership[]
  hasHome: boolean
  onSwitch: (familyId: string) => void
}) {
  const familyId = box.family_id
  const canManage = box.role === "owner" || box.role === "adult"
  useRealtime(familyId)

  const recipesQuery = useRecipes(familyId)
  const { data: recipes = [] } = recipesQuery
  const recipesLoad = loadState(recipesQuery)
  const updateRecipe = useUpdateRecipe(familyId)

  const [sheet, setSheet] = useState<{ open: boolean; editing?: RecipeOut }>({ open: false })
  const [detailId, setDetailId] = useState<string | null>(null)
  const detail = recipes.find((r) => r.id === detailId) ?? null
  const [importOpen, setImportOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)

  function toggleFavorite(recipe: RecipeOut) {
    updateRecipe.mutate(
      { recipeId: recipe.id, data: { is_favorite: !recipe.is_favorite } },
      { onError: () => toast.error("Couldn't update the favorite.") },
    )
  }

  function rate(recipe: RecipeOut, rating: number | null) {
    updateRecipe.mutate(
      { recipeId: recipe.id, data: { rating } },
      { onError: () => toast.error("Couldn't save the rating.") },
    )
  }

  return (
    <div className={COLUMN}>
      <div className="flex flex-wrap items-center gap-2">
        {boxes.length > 1 ? (
          <Select value={familyId} onValueChange={onSwitch}>
            <SelectTrigger className="min-w-0 flex-1" aria-label="Recipe box">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {boxes.map((b) => (
                <SelectItem key={b.family_id} value={b.family_id}>
                  {b.family_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <h1 className="font-heading min-w-0 flex-1 truncate text-xl font-semibold tracking-tight">
            {box.family_name}
          </h1>
        )}
        {hasHome && (
          <Button asChild size="sm" variant="ghost">
            <Link href="/app">MySkylight</Link>
          </Button>
        )}
        {canManage && (
          <Button size="sm" variant="outline" onClick={() => setShareOpen(true)}>
            <UserPlusIcon /> Share
          </Button>
        )}
      </div>

      {canManage && (
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setImportOpen(true)}>
            <SparklesIcon /> Add from a photo or link
          </Button>
          <Button variant="outline" onClick={() => setSheet({ open: true })}>
            <PlusIcon /> Type it in
          </Button>
        </div>
      )}

      {recipesLoad.failed ? (
        <LoadError what="your recipes" offline={recipesLoad.offline} onRetry={recipesLoad.retry} />
      ) : (
        <RecipeLibrary
          recipes={recipes}
          loading={recipesLoad.waiting}
          canManage={canManage}
          onOpen={(r) => setDetailId(r.id)}
          onEdit={(r) => setSheet({ open: true, editing: r })}
          onToggleFavorite={toggleFavorite}
        />
      )}

      <RecipeEditor familyId={familyId} state={sheet} onClose={() => setSheet({ open: false })} />

      <RecipeDetailSheet
        open={detailId !== null}
        onClose={() => setDetailId(null)}
        recipe={detail}
        canManage={canManage}
        onEdit={() => {
          setDetailId(null)
          if (detail) setSheet({ open: true, editing: detail })
        }}
        onToggleFavorite={() => detail && toggleFavorite(detail)}
        onRate={(rating) => detail && rate(detail, rating)}
      />

      <RecipeImportDialog open={importOpen} onClose={() => setImportOpen(false)} familyId={familyId} />
      {shareOpen && (
        <RecipeBoxShare
          open
          onClose={() => setShareOpen(false)}
          familyId={familyId}
          boxName={box.family_name ?? ""}
        />
      )}
    </div>
  )
}

export default function RecipesPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <RecipesInner />
    </Suspense>
  )
}
