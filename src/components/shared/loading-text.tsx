"use client";

import { useI18n } from "@/i18n/context";

export function LoadingText({ className = "p-6 text-sm text-muted-foreground" }: { className?: string }) {
  const { t } = useI18n();
  return <p className={className}>{t("common", "loading")}</p>;
}
