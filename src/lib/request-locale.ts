import { cookies } from "next/headers";
import type { Locale } from "@/i18n/translations";

export async function requestLocale(): Promise<Locale> {
  try {
    const store = await cookies();
    const value = store.get("engineering-portal-locale")?.value;
    if (value === "en" || value === "ru" || value === "ur" || value === "tr") {
      return value;
    }
  } catch {
    // Server components outside a request still render in Turkish.
  }
  return "tr";
}
