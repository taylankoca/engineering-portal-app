"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserCircle, ClipboardList } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { matchWorkLocation, WORK_LOCATIONS } from "@/lib/onboarding-constants";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { User } from "@/types";

export function SettingsClient({ user: initialUser }: { user: User }) {
  const router = useRouter();
  const { t } = useI18n();
  const [user, setUser] = useState(initialUser);
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name);
  const [phone, setPhone] = useState(user.phone || "");
  const [extension, setExtension] = useState(user.extension || "");
  const [title, setTitle] = useState(user.title || "");
  const [location, setLocation] = useState(matchWorkLocation(user.location));
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCompleteProfile = () => {
    router.push("/onboarding");
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const result = await portalApi.updateUser(user.id, {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim() || null,
        extension: extension.trim() || null,
        title: title.trim() || null,
        location: location.trim() || user.location || null,
      });
      const updated = result.user as User;
      setUser(updated);
      toast.success(result.message || t("settings", "profileSaved"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("settings", "profileSaveFailed"));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async () => {
    if (!currentPassword || !password || !passwordConfirmation) {
      toast.error(t("settings", "passwordRequired"));
      return;
    }
    if (password !== passwordConfirmation) {
      toast.error(t("settings", "passwordMismatch"));
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/users/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          current_password: currentPassword,
          password,
          password_confirmation: passwordConfirmation,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || t("settings", "passwordUpdateFailed"));
      toast.success(result.message || t("settings", "passwordUpdated"));
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Hata");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={t("nav", "settings")} />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle className="h-5 w-5 text-primary" />
            {t("settings", "profileTitle")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("settings", "firstName")}</Label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>{t("settings", "lastName")}</Label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "email")}</Label>
            <Input value={user.email} disabled />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "phone")}</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "extension")}</Label>
            <Input value={extension} onChange={(e) => setExtension(e.target.value)} placeholder={t("settings", "extensionHint")} />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "jobTitle")}</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "location")}</Label>
            <Select value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">{t("settings", "chooseLocation")}</option>
              {WORK_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </Select>
          </div>
          <Button onClick={handleSaveProfile} disabled={savingProfile}>
            {savingProfile ? t("common", "loading") : t("settings", "saveProfile")}
          </Button>
          {!user.onboarded && (
            <Button variant="outline" className="mt-2 w-full" onClick={handleCompleteProfile}>
              <ClipboardList className="mr-2 h-4 w-4" />
              {t("settings", "completeProfile")}
            </Button>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings", "changePassword")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {t("settings", "passwordHint")}
          </p>
          <div className="space-y-2">
            <Label>{t("settings", "currentPassword")}</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "newPassword")}</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>{t("settings", "confirmPassword")}</Label>
            <Input
              type="password"
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
          </div>
          <Button onClick={handleSavePassword} disabled={saving}>
            {saving ? t("common", "loading") : t("settings", "updatePassword")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
