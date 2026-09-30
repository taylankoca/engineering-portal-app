import { redirect } from "next/navigation";
import { SettingsClient } from "./settings-client";
import { getSessionUser } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return <SettingsClient user={user} />;
}
