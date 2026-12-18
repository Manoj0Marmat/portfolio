// Edge gate for /admin/* — UX layer. The real security boundary is the
// server-side requireOwner() check in every admin action/route (lib/auth-helpers).
export { auth as middleware } from "@/auth";

export const config = {
  matcher: ["/admin/:path*"],
};
