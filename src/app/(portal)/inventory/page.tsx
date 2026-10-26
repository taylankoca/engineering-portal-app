import { InventoryClient } from "./inventory-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function InventoryPage() {
  const token = await getAuthToken();
  const inventory = await dataService.getInventory(token);
  return (
    <InventoryClient
      items={inventory.items}
      canSeeAll={inventory.canSeeAll}
    />
  );
}
