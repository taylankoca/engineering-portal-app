import { InventoryClient } from "./inventory-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function InventoryPage() {
  const token = await getAuthToken();
  const [inventory, user] = await Promise.all([dataService.getInventory(token), getSessionUser()]);
  return (
    <InventoryClient
      items={inventory.items}
      canSeeAll={inventory.canSeeAll}
      viewerId={user?.id ?? null}
    />
  );
}
