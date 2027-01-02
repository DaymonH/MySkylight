// The signed-in user's memberships. A family is either a household (the whole app) or a
// recipe box (a relative's recipes only, at /recipes). Every screen that picks "my family"
// must pick from the households, never from `memberships[0]`.

export interface Membership {
  id: string
  family_id: string
  role: "owner" | "adult" | "child" | "viewer"
  family_kind?: "home" | "recipes"
  family_name?: string
}

const isRecipeBox = (m: Pick<Membership, "family_kind">) => m.family_kind === "recipes"

export const homeMemberships = <T extends Pick<Membership, "family_kind">>(list: T[]) =>
  list.filter((m) => !isRecipeBox(m))

export const recipeBoxes = <T extends Pick<Membership, "family_kind">>(list: T[]) =>
  list.filter(isRecipeBox)
