import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { requestLocale } from "@/lib/request-locale";
import { CalendarClient } from "./calendar-client";

export default async function CalendarPage() {
  const token = await getAuthToken();
  const locale = await requestLocale();
  const now = new Date();
  const from = `${now.getFullYear() - 1}-01-01`;
  const to = `${now.getFullYear() + 1}-12-31`;
  const { layers, events } = await dataService.getCalendar(token, from, to, locale);
  return <CalendarClient initialLayers={layers} initialEvents={events} />;
}
