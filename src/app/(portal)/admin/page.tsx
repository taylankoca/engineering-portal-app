import { redirect } from "next/navigation";
import { AdminClient } from "./admin-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function AdminPage() {
  const user = await getSessionUser();
  const isAdmin =
    user?.relation?.toUpperCase() === "ADMIN" ||
    user?.relation?.toUpperCase() === "YONETICI";
  if (!isAdmin) redirect("/dashboard");

  const token = await getAuthToken();
  const [health, audit] = await Promise.all([
    dataService.getHealth(token),
    dataService.getAudit(token),
  ]);

  return <AdminClient health={health} audit={audit} />;
}
