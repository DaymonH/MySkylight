import type { Metadata } from "next"
import { ChefHatIcon } from "lucide-react"
import { UserButton } from "@clerk/nextjs"

import { OfflineBar } from "@/components/offline-bar"

// The recipes-only surface for relatives. Its own manifest and icon, so "Add to Home
// Screen" installs a recipe app rather than the family calendar.
export const metadata: Metadata = {
  title: "Recipe Box",
  manifest: "/recipes-manifest.json",
  appleWebApp: {
    capable: true,
    title: "Recipes",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/recipes-apple-touch-icon.png",
  },
}

// Same pinned shell as the companion app (see app/app/layout.tsx).
export default function RecipesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background text-foreground fixed inset-0 flex flex-col overflow-hidden overscroll-none pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
      <header className="bg-background/80 flex h-14 flex-shrink-0 items-center gap-2.5 border-b px-4">
        <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-xl shadow-sm">
          <ChefHatIcon className="size-5" />
        </span>
        <span className="font-heading text-lg font-semibold tracking-tight">Recipe Box</span>
        <div className="ml-auto flex items-center">
          <UserButton />
        </div>
      </header>
      <OfflineBar />
      <main className="flex min-h-0 flex-1 flex-col">{children}</main>
    </div>
  )
}
