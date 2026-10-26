import { PeopleClient } from "./people-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";

export default async function PeoplePage() {
  const token = await getAuthToken();
  const cookieUser = await getSessionUser();
  const [users, sessionUser] = await Promise.all([
    dataService.getUsers(token),
    dataService.getAuthSession(token),
  ]);
  const fromList = cookieUser?.id
    ? users.find((user) => Number(user.id) === Number(cookieUser.id))
    : null;
  const currentUser = cookieUser
    ? {
        ...cookieUser,
        ...(sessionUser || {}),
        ...(fromList || {}),
        photo_url:
          fromList?.photo_url || sessionUser?.photo_url || cookieUser.photo_url || null,
      }
    : null;
  const isAdmin =
    currentUser?.relation?.toUpperCase() === "ADMIN" ||
    currentUser?.relation?.toUpperCase() === "YONETICI";
  return <PeopleClient users={users} isAdmin={isAdmin} currentUser={currentUser} />;
}
