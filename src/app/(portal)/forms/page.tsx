import { FormsClient } from "./forms-client";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { requestLocale } from "@/lib/request-locale";

export default async function FormsPage() {
  const token = await getAuthToken();
  const locale = await requestLocale();
  const { forms, can_manage: canManage } = await dataService.getForms(token, locale);
  return <FormsClient forms={forms} canManage={canManage} />;
}
