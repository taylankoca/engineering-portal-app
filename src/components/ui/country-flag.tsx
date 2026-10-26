"use client";

import { Globe2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** ISO 3166-1 alpha-2 → flagcdn slug (Windows'ta emoji bayraklar TR/UK metnine düşer). */
const FLAG_SLUG: Record<string, string> = {
  XK: "xk",
};

type CountryFlagProps = {
  code?: string | null;
  className?: string;
  title?: string;
};

export function CountryFlag({ code, className, title }: CountryFlagProps) {
  const iso = String(code || "").trim().toUpperCase();
  if (!iso || iso === "OTHER") {
    return (
      <span
        className={cn(
          "inline-flex h-3.5 w-5 shrink-0 items-center justify-center rounded-[2px] bg-muted text-muted-foreground",
          className
        )}
        title={title || "Other"}
        aria-hidden
      >
        <Globe2 className="h-3 w-3" />
      </span>
    );
  }

  const slug = FLAG_SLUG[iso] || iso.toLowerCase();

  return (
    // eslint-disable-next-line @next/next/no-img-element -- small remote flag asset; next/image not needed
    <img
      src={`https://flagcdn.com/w40/${slug}.png`}
      srcSet={`https://flagcdn.com/w80/${slug}.png 2x`}
      width={20}
      height={14}
      alt=""
      title={title || iso}
      loading="lazy"
      decoding="async"
      className={cn("inline-block h-3.5 w-5 shrink-0 rounded-[2px] object-cover", className)}
    />
  );
}
