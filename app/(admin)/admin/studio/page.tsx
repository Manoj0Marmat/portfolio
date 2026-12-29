import { redirect } from "next/navigation";
import { isOwner } from "@/lib/auth-helpers";
import { azureConfig } from "@/lib/azureFree";
import Studio from "./Studio";

export default async function StudioPage() {
  if (!(await isOwner())) redirect("/login");
  return <Studio nativeSQL={!!azureConfig()} />;
}
