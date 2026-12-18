import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { AdminShell } from "./AdminShell";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  // Server-side gate (defense in depth behind middleware).
  if (!session?.user?.isOwner) redirect("/login");

  async function doSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <AdminShell
      user={{ name: session.user.name, image: session.user.image }}
      signOutAction={doSignOut}
    >
      {children}
    </AdminShell>
  );
}
