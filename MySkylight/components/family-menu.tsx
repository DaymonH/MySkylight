"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { BookOpenIcon, MenuIcon } from "lucide-react"

import { useApi } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { homeMemberships, recipeBoxes, type Membership } from "@/lib/memberships"
import { appNav, isActive, type NavItem } from "@/components/app-nav-items"
import { cn } from "@/lib/utils"


/** The signed-in user's family + whether they can manage it (shared with the bottom bar). */
export function useFamilyNav() {
  const api = useApi()
  const { data: memberships } = useQuery({
    queryKey: ["me", "memberships"],
    queryFn: () => api.get<Membership[]>("/me/memberships"),
  })
  const membership = homeMemberships(memberships ?? [])[0]
  if (!membership) return null
  const canManage = membership.role === "owner" || membership.role === "adult"
  const nav = appNav(membership.family_id)
  // Someone in a household who was also invited to a relative's recipe box.
  if (recipeBoxes(memberships ?? []).length > 0) {
    nav.main.push({ label: "Recipe boxes", href: "/recipes", icon: BookOpenIcon })
  }
  return { familyId: membership.family_id, canManage, nav }
}

export function NavMenuItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const active = isActive(item, pathname)
  return (
    <DropdownMenuItem asChild className={cn(active && "bg-accent font-medium")}>
      <Link href={item.href} aria-current={active ? "page" : undefined}>
        <item.icon /> {item.label}
      </Link>
    </DropdownMenuItem>
  )
}

/** Header menu (tablet / desktop; phones use the bottom bar): every page, grouped. */
export function FamilyMenu() {
  const pathname = usePathname()
  const fam = useFamilyNav()
  if (!fam) return null
  const { canManage, nav } = fam
  const keep = (i: NavItem) => !i.adultOnly || canManage
  const people = nav.people.filter(keep)
  const settings = nav.settings.filter(keep)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label="Menu">
          <MenuIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        {nav.main.map((i) => (
          <NavMenuItem key={i.href} item={i} pathname={pathname} />
        ))}
        {people.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-muted-foreground text-xs">People</DropdownMenuLabel>
            {people.map((i) => (
              <NavMenuItem key={i.href} item={i} pathname={pathname} />
            ))}
          </>
        )}
        {settings.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-muted-foreground text-xs">Settings</DropdownMenuLabel>
            {settings.map((i) => (
              <NavMenuItem key={i.href} item={i} pathname={pathname} />
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
