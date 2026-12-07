"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/context";
import type { translations } from "@/i18n/translations";

type Section = keyof (typeof translations)["tr"];

/** Sunucu sayfalarında seçilen dille yazılan geri bağlantısı. */
export function BackLink({ href, section, label }: { href: string; section: Section; label: string }) {
  const { t } = useI18n();
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft className="h-4 w-4" />
      {t(section, label)}
    </Link>
  );
}
