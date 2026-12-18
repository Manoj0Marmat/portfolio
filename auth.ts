import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

/**
 * Owner-only auth. The site has exactly one privileged user — the owner —
 * identified by their IMMUTABLE GitHub numeric id (not email, which can change).
 * If OWNER_GITHUB_ID is unset, NOBODY can sign in (secure default).
 */
const OWNER_ID = process.env.OWNER_GITHUB_ID;

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 }, // 7 days
  pages: { signIn: "/login" },
  providers: [GitHub],
  callbacks: {
    // Gate 1: only the owner's GitHub account may complete sign-in.
    signIn({ profile }) {
      return Boolean(OWNER_ID) && String(profile?.id) === OWNER_ID;
    },
    jwt({ token, profile }) {
      if (profile?.id != null) token.gh = String(profile.id);
      return token;
    },
    session({ session, token }) {
      session.user.isOwner = Boolean(OWNER_ID) && token.gh === OWNER_ID;
      return session;
    },
    // Gate 2 (middleware): block /admin/* unless the session is the owner.
    authorized({ auth: session, request }) {
      const isAdmin = request.nextUrl.pathname.startsWith("/admin");
      if (!isAdmin) return true;
      return Boolean(session?.user?.isOwner);
    },
  },
});
