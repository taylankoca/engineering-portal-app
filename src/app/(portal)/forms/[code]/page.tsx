import { notFound } from "next/navigation";
import { FormFillClient } from "./form-fill-client";
import { getAuthToken, getSessionUser } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { requestLocale } from "@/lib/request-locale";

export default async function FormDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const token = await getAuthToken();
  const locale = await requestLocale();
  const [form, user] = await Promise.all([
    dataService.getForm(code, token, locale),
    getSessionUser(),
  ]);
  if (!form) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <FormFillClient form={form} user={user} />
    </div>
  );
}
