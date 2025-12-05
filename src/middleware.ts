import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher([
  '/profile(.*)',
  '/friends(.*)',
  '/qr-code(.*)',
  '/edit-profile(.*)',
  '/setup(.*)',
  '/mod(.*)',
  '/admin(.*)',
]);

// Define public routes that should bypass auth (including webhooks)
const isPublicRoute = createRouteMatcher([
  '/api/webhooks(.*)',
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/profile/public(.*)',
]);

export default clerkMiddleware(async (auth, req) => {
  // Allow webhooks and other public routes
  if (isPublicRoute(req)) {
    return;
  }
  
  // Protect routes that match the pattern
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
