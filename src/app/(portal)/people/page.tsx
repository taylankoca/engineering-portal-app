import { PeopleClient } from "./people-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function PeoplePage() {
  const token = await getAuthToken();
  const currentUser = await getSessionUser();
  const users = await dataService.getUsers(token);
  const isAdmin =
    currentUser?.relation?.toUpperCase() === "ADMIN" ||
    currentUser?.relation?.toUpperCase() === "YONETICI";
  return <PeopleClient users={users} isAdmin={isAdmin} currentUser={currentUser} />;
}
