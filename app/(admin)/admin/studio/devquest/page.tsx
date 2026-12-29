import { redirect } from "next/navigation";
import { isOwner } from "@/lib/auth-helpers";
import Studio from "../Studio";
import "./quest.css";
export const metadata = {
  title: "DevQuest",
  manifest: "/devquest.webmanifest",
  icons: { apple: "/devquest-runtime/icon-180.png" },
  appleWebApp: { capable: true, title: "DevQuest" },
};
export const viewport = {
  themeColor: "#10171e",
  width: "device-width",
  initialScale: 1,
};
export default async function Page() {
  if (!(await isOwner())) redirect("/login");
  return <Studio quest />;
}
