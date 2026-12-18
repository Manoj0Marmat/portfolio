import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      isOwner?: boolean;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    /** The signed-in user's GitHub numeric id (as string). */
    gh?: string;
  }
}
