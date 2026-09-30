import { SubcontractorsClient } from "./subcontractors-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function SubcontractorsPage() {
  const token = await getAuthToken();
  const items = await dataService.getSubcontractors(token);
  return <SubcontractorsClient items={items} />;
}
