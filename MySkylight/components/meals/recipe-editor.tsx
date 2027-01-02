"use client"

import { toast } from "sonner"

import {
  useCreateRecipe,
  useDeleteRecipe,
  useSetRecipeImage,
  useUpdateRecipe,
} from "@/hooks/use-meals"
import {
  RecipeSheet,
  type RecipeFormValues,
  toRecipePayload,
} from "@/components/meals/recipe-sheet"
import { splitRemotePhoto } from "@/lib/recipe-photo"
import type { RecipeOut } from "@/lib/types/meal"

/** The create / edit / delete wiring around {@link RecipeSheet}. */
export function RecipeEditor({
  familyId,
  state,
  onClose,
}: {
  familyId: string
  state: { open: boolean; editing?: RecipeOut }
  onClose: () => void
}) {
  const createRecipe = useCreateRecipe(familyId)
  const updateRecipe = useUpdateRecipe(familyId)
  const deleteRecipe = useDeleteRecipe(familyId)
  const setPhoto = useSetRecipeImage(familyId)
  const editing = state.editing

  async function handleSubmit(values: RecipeFormValues) {
    // A photo URL from another site is copied to our server once the recipe is saved.
    const { payload, remote } = splitRemotePhoto(toRecipePayload(values))
    try {
      const saved = editing
        ? await updateRecipe.mutateAsync({ recipeId: editing.id, data: payload })
        : await createRecipe.mutateAsync(payload)
      if (remote) {
        try {
          await setPhoto.mutateAsync({ recipeId: saved.id, url: remote, referer: payload.source_url })
        } catch {
          toast.warning("Recipe saved, but its photo couldn't be saved. Check the link and try again.")
          onClose()
          return
        }
      }
      onClose()
      toast.success(editing ? "Recipe saved" : "Recipe created")
    } catch {
      toast.error(
        editing ? "Couldn't save the recipe. Please try again." : "Couldn't create the recipe. Please try again."
      )
    }
  }

  function handleDelete() {
    if (!editing) return
    deleteRecipe.mutate(editing.id, {
      onSuccess: () => {
        onClose()
        toast.success("Recipe deleted")
      },
      onError: () => toast.error("Couldn't delete the recipe."),
    })
  }

  return (
    <RecipeSheet
      open={state.open}
      onClose={onClose}
      onSubmit={handleSubmit}
      onDelete={editing ? handleDelete : undefined}
      isPending={createRecipe.isPending || updateRecipe.isPending || setPhoto.isPending}
      isDeleting={deleteRecipe.isPending}
      editing={editing}
    />
  )
}
