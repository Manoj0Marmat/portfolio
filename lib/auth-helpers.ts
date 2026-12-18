import { auth } from "@/auth";

/**
 * The real security boundary. Call at the TOP of every admin Server Action and
 * owner-only route handler — middleware does NOT protect those. Throws if the
 * caller isn't the owner.
 */
export async function requireOwner() {
  const session = await auth();
  if (!session?.user?.isOwner) {
    throw new Error("Unauthorized");
  }
  return session.user;
}

export async function isOwner(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user?.isOwner);
}
