import { redirect } from "next/navigation";
import { SettingsClient } from "./settings-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import type { InventoryItem, User } from "@/types";

export default async function SettingsPage() {
  const [token, sessionUser] = await Promise.all([getAuthToken(), getSessionUser()]);
  if (!sessionUser || !token) redirect("/login");

  let user: User = sessionUser;
  let inventories: InventoryItem[] = [];
  try {
    const [status, inventory] = await Promise.all([
      dataService.getOnboarding(token),
      dataService.getInventory(token),
    ]);
    if (status.user) {
      user = { ...sessionUser, ...status.user };
    }
    const ownId = user.id;
    inventories = (inventory.items || []).filter(
      (item) => Number(item.user_id ?? item.user?.id) === Number(ownId)
    );
  } catch {
    user = sessionUser;
    inventories = [];
  }

  return <SettingsClient user={user} inventories={inventories} />;
}
