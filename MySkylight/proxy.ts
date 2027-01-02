import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/invite/accept(.*)",
  "/api/webhooks/(.*)",
  "/api/health",
  // Browsers fetch `<link rel="manifest">` without cookies, so behind the login these
  // 404 and the app can't be installed. They hold only the name, icons and start URL.
  "/manifest.json",
  "/device-manifest.json",
  "/recipes-manifest.json",
])

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
}
