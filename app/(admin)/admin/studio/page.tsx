import { redirect } from "next/navigation";
import { isOwner } from "@/lib/auth-helpers";
import Studio from "./Studio";

export default async function StudioPage() {
  if (!(await isOwner())) redirect("/login");
  return <Studio />;
}
