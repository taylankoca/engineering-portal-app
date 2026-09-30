"use client";

import Link from "next/link";
import { ArrowLeft, Mail, MapPin, Phone } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useI18n } from "@/i18n/context";
import { localeTag } from "@/i18n/translations";
import { formatDate, getInitials } from "@/lib/utils";
import type { User } from "@/types";

export function PersonDetail({ user }: { user: User }) {
  const { t, locale } = useI18n();
  const tag = localeTag(locale);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        href="/people"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        {t("settings", "backToPeople")}
      </Link>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg">
              {getInitials(user.first_name, user.last_name)}
            </AvatarFallback>
          </Avatar>
          <div>
            <CardTitle className="text-2xl">
              {user.first_name} {user.last_name}
            </CardTitle>
            <p className="text-muted-foreground">{user.title || "—"}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 text-sm">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <a href={`mailto:${user.email}`} className="hover:text-primary">
              {user.email}
            </a>
          </div>
          {user.phone && (
            <div className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span>{user.phone}</span>
            </div>
          )}
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span>
              {t("settings", "extension")}: {user.extension || "—"}
            </span>
          </div>
          {user.location && (
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span>{user.location}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {user.can_view_details && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings", "details")}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm sm:grid-cols-2">
            <Detail label={t("settings", "personalEmail")} value={user.email_personal} />
            <Detail label={t("settings", "birthday")} value={user.birthday ? formatDate(user.birthday, tag) : null} />
            <Detail label={t("settings", "employmentAt")} value={user.employment_at ? formatDate(user.employment_at, tag) : null} />
            <Detail label={t("settings", "bloodType")} value={user.blood_type} />
            <Detail label={t("settings", "nationalId")} value={user.tckn} />
            <Detail label={t("settings", "homeAddress")} value={user.home_address} />
            <Detail label={t("settings", "emergencyName")} value={user.emergency_contact_name} />
            <Detail label={t("settings", "emergencyPhone")} value={user.emergency_contact_phone} />
          </CardContent>
        </Card>
      )}

      {user.can_view_inventory && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("settings", "inventory")}</CardTitle>
          </CardHeader>
          <CardContent>
            {(user.inventories || []).length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("settings", "noInventory")}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {(user.inventories || []).map((item) => (
                  <li key={item.id} className="rounded-md border px-3 py-2">
                    <p className="font-medium">{item.name || t("settings", "asset")}</p>
                    {item.description ? (
                      <p className="text-muted-foreground">{item.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}
