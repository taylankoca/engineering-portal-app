"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CountryFlag } from "@/components/ui/country-flag";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/context";

/** Giriş gibi menü çubuğu olmayan sayfalarda dil seçimi. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, locales, t } = useI18n();
  const current = locales.find((item) => item.code === locale);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("login", "language")}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md border bg-background/80 px-3 text-sm shadow-sm backdrop-blur transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className
          )}
        >
          <Globe className="h-4 w-4 text-muted-foreground" aria-hidden />
          <CountryFlag code={current?.country} title={current?.label} />
          <span>{current?.label}</span>
          <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[10rem]">
        {locales.map((item) => (
          <DropdownMenuItem key={item.code} onClick={() => setLocale(item.code)}>
            <CountryFlag code={item.country} title={item.label} className="mr-2" />
            <span className="flex-1">{item.label}</span>
            {item.code === locale && <Check className="ml-2 h-4 w-4 text-primary" aria-hidden />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
