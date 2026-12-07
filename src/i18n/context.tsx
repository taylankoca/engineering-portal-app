"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { setAppDateLocale } from "./date-locale";
import { localeTag, translations, type Locale, locales } from "./translations";

type TranslateVars = Record<string, string | number>;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (section: keyof (typeof translations)["tr"], key: string, vars?: TranslateVars) => string;
  locales: typeof locales;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "engineering-portal-locale";

/** Seçimi hem tarayıcıda hem sunucu yanıtlarının okuyacağı çerezde tutar. */
function persistLocale(locale: Locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    /* depolama kapalı olabilir */
  }
  document.cookie = `${STORAGE_KEY}=${locale};path=/;max-age=31536000;samesite=lax`;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  useEffect(() => {
    // Öncelik: bağlantıdaki ?lang=, sonra kayıtlı seçim, sonra tarayıcı dili.
    const fromLink = new URLSearchParams(window.location.search).get("lang")?.toLowerCase() as Locale | undefined;
    const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
    const browser = (navigator.language || "").slice(0, 2).toLowerCase() as Locale;
    const initial = [fromLink, saved, browser].find(
      (code): code is Locale => Boolean(code && code in translations)
    );
    if (!initial) return;
    setLocaleState(initial);
    persistLocale(initial);
  }, []);

  useEffect(() => {
    setAppDateLocale(localeTag(locale));
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "ur" ? "ur" : locale;
    }
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    persistLocale(next);
  }, []);

  const t = useCallback(
    (section: keyof (typeof translations)["tr"], key: string, vars?: TranslateVars) => {
      const current = translations[locale][section] as Record<string, string> | undefined;
      const base = translations.tr[section] as Record<string, string> | undefined;
      let text = current?.[key] || base?.[key] || key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          text = text.split(`{${name}}`).join(String(value));
        }
      }
      return text;
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, setLocale, t, locales }),
    [locale, setLocale, t]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
