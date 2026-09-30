"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { translations, type Locale, locales } from "./translations";

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (section: keyof (typeof translations)["tr"], key: string) => string;
  locales: typeof locales;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("tr");

  useEffect(() => {
    const saved = localStorage.getItem("engineering-portal-locale") as Locale | null;
    if (saved && translations[saved]) {
      setLocaleState(saved);
      document.cookie = `engineering-portal-locale=${saved};path=/;max-age=31536000;samesite=lax`;
    }
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("engineering-portal-locale", next);
    document.cookie = `engineering-portal-locale=${next};path=/;max-age=31536000;samesite=lax`;
  }, []);

  const t = useCallback(
    (section: keyof (typeof translations)["tr"], key: string) => {
      const current = translations[locale][section] as Record<string, string>;
      const base = translations.tr[section] as Record<string, string>;
      return current[key] || base[key] || key;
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
