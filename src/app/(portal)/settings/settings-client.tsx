"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { UserCircle, ClipboardList, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import {
  InventoryDescription,
  InventoryEditorDialog,
  InventoryPhotoThumb,
} from "@/components/inventory/inventory-editor-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Select } from "@/components/ui/select";
import { usePortalAccess } from "@/components/layout/access-context";
import { filterDisplayInventories } from "@/lib/inventory-utils";
import { matchWorkLocation, ONBOARDING_DOCUMENT_FIELDS, WORK_LOCATIONS } from "@/lib/onboarding-constants";
import { portalApi } from "@/lib/portal-client";
import { useI18n } from "@/i18n/context";
import type { InventoryItem, User } from "@/types";

const DOCUMENT_LABEL_KEYS: Record<string, string> = {
  photo: "photo",
  cv: "cv",
  diploma_document: "diploma",
  chamber_registration_document: "chamber",
  notarized_signature_statement: "signature",
  work_experience_proof_documents: "experience",
};

function documentUrl(user: User, field: string): string | null {
  const value = user[`${field}_url` as keyof User];
  return typeof value === "string" && value.trim() ? value : null;
}

export function SettingsClient({
  user: initialUser,
  inventories: initialInventories,
}: {
  user: User;
  inventories: InventoryItem[];
}) {
  const router = useRouter();
  const { t } = useI18n();
  const { canEditRecords } = usePortalAccess();
  const canManageInventory = canEditRecords;
  const [user, setUser] = useState(initialUser);
  const [inventories, setInventories] = useState(() => filterDisplayInventories(initialInventories));
  const [inventoryDialogOpen, setInventoryDialogOpen] = useState(false);
  const [editingInventory, setEditingInventory] = useState<InventoryItem | null>(null);
  const [savingInventory, setSavingInventory] = useState(false);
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
  const [savingDocuments, setSavingDocuments] = useState(false);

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
      toast.error(error instanceof Error ? error.message : t("common", "error"));
    } finally {
      setSaving(false);
    }
  };

  const openInventoryCreate = () => {
    setEditingInventory(null);
    setInventoryDialogOpen(true);
  };

  const openInventoryEdit = (item: InventoryItem) => {
    setEditingInventory(item);
    setInventoryDialogOpen(true);
  };

  const handleSaveInventory = async (payload: {
    name: string;
    description: string;
    photo?: File;
  }) => {
    setSavingInventory(true);
    try {
      const formData = new FormData();
      formData.append("name", payload.name);
      formData.append("description", payload.description);
      if (payload.photo) formData.append("photo", payload.photo);

      if (editingInventory) {
        const result = await portalApi.updateInventory(editingInventory.id, formData);
        const updated = result.inventory as InventoryItem;
        setInventories((prev) =>
          filterDisplayInventories(
            prev.map((item) => (item.id === editingInventory.id ? { ...item, ...updated } : item))
          )
        );
        toast.success(t("inventory", "updated"));
      } else {
        const result = await portalApi.createInventory(formData);
        const created = result.inventory as InventoryItem;
        setInventories((prev) => filterDisplayInventories([created, ...prev]));
        toast.success(t("inventory", "created"));
      }
      setInventoryDialogOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "saveFailed"));
    } finally {
      setSavingInventory(false);
    }
  };

  const handleDeleteInventory = async (item: InventoryItem) => {
    if (!window.confirm(`"${item.name}" silinsin mi?`)) return;
    try {
      await portalApi.deleteInventory(item.id);
      setInventories((prev) => prev.filter((row) => row.id !== item.id));
      toast.success(t("inventory", "deleted"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "deleteFailed"));
    }
  };

  const handleSaveDocuments = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const hasFile = ONBOARDING_DOCUMENT_FIELDS.some(({ name }) => {
      const value = data.get(name);
      return value instanceof File && value.size > 0;
    });
    if (!hasFile) {
      toast.error(t("settings", "documentsRequired"));
      return;
    }

    setSavingDocuments(true);
    try {
      const res = await fetch("/api/onboarding", { method: "POST", body: data });
      const result = await res.json();
      if (!res.ok || result.success === false) {
        throw new Error(result.message || t("settings", "documentsSaveFailed"));
      }
      if (result.user) {
        setUser(result.user as User);
      }
      form.reset();
      toast.success(result.message || t("settings", "documentsSaved"));
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("settings", "documentsSaveFailed"));
    } finally {
      setSavingDocuments(false);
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
            <PhoneInput value={phone} onChange={setPhone} />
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
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5 text-primary" />
            {t("settings", "inventory")}
          </CardTitle>
          {canManageInventory ? (
            <Button type="button" size="sm" onClick={openInventoryCreate}>
              <Plus className="h-4 w-4" />
              {t("onboarding", "addAsset")}
            </Button>
          ) : null}
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">{t("settings", "inventoryHint")}</p>
          {inventories.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("settings", "noInventory")}</p>
          ) : (
            <ul className="space-y-2">
              {inventories.map((item) => (
                <li key={item.id} className="flex items-start gap-3 rounded-md border px-3 py-2">
                  {item.photo_url ? (
                    <InventoryPhotoThumb src={item.photo_url} alt={item.name || ""} />
                  ) : null}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.name || t("settings", "asset")}</p>
                    <InventoryDescription value={item.description} />
                  </div>
                  {canManageInventory ? (
                    <div className="flex shrink-0 gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openInventoryEdit(item)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleDeleteInventory(item)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("settings", "documentsTitle")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSaveDocuments} className="space-y-4">
            <p className="text-sm text-muted-foreground">{t("settings", "documentsHint")}</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {ONBOARDING_DOCUMENT_FIELDS.map(({ name, accept }) => {
                const current = documentUrl(user, name);
                const labelKey = DOCUMENT_LABEL_KEYS[name] || name;
                return (
                  <div key={name} className="space-y-2">
                    <Label>{t("onboarding", labelKey)}</Label>
                    {current ? (
                      <a
                        href={current}
                        target="_blank"
                        rel="noreferrer"
                        className="block text-sm text-primary underline-offset-2 hover:underline"
                      >
                        {t("settings", "viewDocument")}
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t("settings", "noDocument")}</p>
                    )}
                    <Input type="file" name={name} accept={accept} />
                  </div>
                );
              })}
            </div>
            <Button type="submit" disabled={savingDocuments}>
              {savingDocuments ? t("common", "loading") : t("settings", "saveDocuments")}
            </Button>
          </form>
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

      {canManageInventory ? (
        <InventoryEditorDialog
          open={inventoryDialogOpen}
          onOpenChange={setInventoryDialogOpen}
          editing={editingInventory}
          saving={savingInventory}
          onSave={handleSaveInventory}
        />
      ) : null}
    </div>
  );
}
