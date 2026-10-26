import { NotificationsClient } from "./notifications-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function NotificationsPage() {
  const token = await getAuthToken();
  const notifications = await dataService.getNotifications(token);
  return <NotificationsClient initialNotifications={notifications} />;
}
