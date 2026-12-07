import { cookies, headers } from "next/headers";
import { translations, type Locale } from "@/i18n/translations";

export const LOCALE_COOKIE = "engineering-portal-locale";

function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && value in translations);
}

/** İstekteki dil: önce çerez (arayüz seçimi), sonra x-locale başlığı, yoksa Türkçe. */
export async function requestLocale(): Promise<Locale> {
  try {
    const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
    if (isLocale(saved)) return saved;
    const header = (await headers()).get("x-locale");
    if (isLocale(header)) return header;
  } catch {
    // istek bağlamı dışında çağrıldı
  }
  return "tr";
}

/** API yollarının kullanıcıya dönen kısa iletileri, seçilen dilde. */
export async function serverText(key: string): Promise<string> {
  const locale = await requestLocale();
  return translations[locale].server[key] || translations.tr.server[key] || key;
}
