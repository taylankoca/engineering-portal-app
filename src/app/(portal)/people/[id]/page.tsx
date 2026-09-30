import { notFound } from "next/navigation";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { PersonDetail } from "./person-detail";

export default async function PersonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const token = await getAuthToken();
  const user = await dataService.getUser(Number(id), token);
  if (!user) notFound();

  return <PersonDetail user={user} />;
}
