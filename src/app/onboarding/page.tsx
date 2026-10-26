"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AlterLogo } from "@/components/shared/alter-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PhoneInput } from "@/components/ui/phone-input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/context";
import {
  BLOOD_TYPES,
  WORK_LOCATIONS,
  ONBOARDING_DOCUMENT_FIELDS,
  ONBOARDING_STEPS,
  formatMissingFields,
  buildOnboardingSummary,
  matchWorkLocation,
  resolveOnboardingSteps,
  onboardingApiStepForKey,
  onboardingStepIndex,
  onboardingUiIndexForApiStep,
  onboardingUiIndexAfterSubmit,
  onboardingProgressLabel,
  onboardingProgressValue,
} from "@/lib/onboarding-constants";
import { portalApi } from "@/lib/portal-client";
import { filterDisplayInventories } from "@/lib/inventory-utils";
import type { OnboardingStep, User } from "@/types";

function buildPersonalSchema(required: string, nationalIdInvalid: string) {
  return z.object({
    birthday: z.string().min(1, required),
    employment_at: z.string().min(1, required),
    blood_type: z.string().min(1, required),
    title: z.string().min(1, required),
    phone: z.string().min(1, required),
    extension: z.string().optional(),
    location: z.string().min(1, required),
    tckn: z.string().min(11, nationalIdInvalid),
  });
}

function buildPasswordSchema(passwordShort: string, passwordMismatch: string) {
  return z
    .object({
      password: z.string().min(8, passwordShort),
      password_confirmation: z.string(),
    })
    .refine((d) => d.password === d.password_confirmation, {
      message: passwordMismatch,
      path: ["password_confirmation"],
    });
}

function buildAddressSchema(required: string) {
  return z.object({
    home_address: z.string().min(1, required),
  });
}

function buildEmergencySchema(required: string) {
  return z.object({
    emergency_contact_name: z.string().min(1, required),
    emergency_contact_phone: z.string().min(1, required),
  });
}

async function postOnboarding(payload: Record<string, unknown> | FormData, fallback: string) {
  const isFormData = payload instanceof FormData;
  const res = await fetch("/api/onboarding", {
    method: "POST",
    body: isFormData ? payload : JSON.stringify(payload),
    headers: isFormData ? undefined : { "Content-Type": "application/json" },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || fallback);
  return data;
}

export default function OnboardingPage() {
  const router = useRouter();
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [steps, setSteps] = useState<OnboardingStep[]>([...ONBOARDING_STEPS]);
  const [apiTotalSteps, setApiTotalSteps] = useState<number>(ONBOARDING_STEPS.length);

  const goToKey = (key: string) => {
    const index = onboardingStepIndex(steps, key);
    if (index >= 0) setStep(index);
  };

  useEffect(() => {
    async function loadStatus() {
      try {
        const res = await fetch("/api/onboarding");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || t("onboarding", "statusFailed"));
        const resolvedSteps = resolveOnboardingSteps(data.steps);
        const totalSteps = Math.max(1, Number(data.total_steps || resolvedSteps.length));
        setSteps(resolvedSteps);
        setApiTotalSteps(totalSteps);
        setUser(data.user);
        const apiStep = Math.max(1, Number(data.onboarding_step || 1));
        setStep(onboardingUiIndexForApiStep(apiStep, resolvedSteps, totalSteps));
        if (data.onboarded) {
          router.replace("/dashboard");
        }
      } catch (error) {
        toast.error(error instanceof Error ? error.message : t("common", "error"));
      } finally {
        setLoading(false);
      }
    }
    loadStatus();
  }, [router]);

  const progress = onboardingProgressValue(step, steps);
  const progressLabel = onboardingProgressLabel(step, steps, t("onboarding", "complete"));
  const currentStepKey = steps[step]?.key ?? "welcome";
  const stepTitleKey: Record<string, string> = {
    welcome: "title",
    personal: "personalInfo",
    password: "password",
    address: "address",
    emergency: "emergency",
    documents: "documents",
    inventory: "inventory",
    complete: "complete",
  };
  const missingFieldLabels = {
    birthday: t("onboarding", "birthday"),
    employment_at: t("onboarding", "employmentAt"),
    blood_type: t("onboarding", "bloodType"),
    title: t("onboarding", "jobTitle"),
    phone: t("onboarding", "phone"),
    location: t("onboarding", "location"),
    tckn: t("onboarding", "nationalId"),
    home_address: t("onboarding", "homeAddress"),
    emergency_contact_name: t("settings", "emergencyName"),
    emergency_contact_phone: t("settings", "emergencyPhone"),
  };
  const summaryLabels = {
    ...missingFieldLabels,
    extension: t("onboarding", "extension"),
    jobTitle: t("onboarding", "jobTitle"),
    personalInfo: t("onboarding", "personalInfo"),
    employmentShort: t("onboarding", "employmentShort"),
    address: t("onboarding", "address"),
    emergency: t("onboarding", "emergency"),
    contactShort: t("onboarding", "contactShort"),
    documents: t("onboarding", "documents"),
    photo: t("onboarding", "photo"),
    cv: t("onboarding", "cv"),
    diploma: t("onboarding", "diploma"),
    chamber: t("onboarding", "chamber"),
    signature: t("onboarding", "signature"),
    experience: t("onboarding", "experience"),
    uploaded: t("onboarding", "uploaded"),
    noDocuments: t("onboarding", "noDocuments"),
    inventory: t("onboarding", "inventory"),
    noAssets: t("onboarding", "noAssets"),
  };
  const welcomeName = [user?.first_name, user?.last_name].filter(Boolean).join(" ");

  const submitStep = async (apiStep: number, payload: Record<string, unknown> | FormData) => {
    setSubmitting(true);
    try {
      if (payload instanceof FormData) {
        payload.set("step", String(apiStep));
      } else {
        payload.step = apiStep;
      }

      const result = await postOnboarding(payload, t("onboarding", "updateFailed"));
      setUser(result.user);
      const finishAt = Number(result.total_steps || apiTotalSteps);
      if (result.total_steps) {
        setApiTotalSteps(Number(result.total_steps));
      }

      if (apiStep >= finishAt) {
        if (result.onboarded) {
          toast.success(t("onboarding", "profileCompleted"));
          router.push("/dashboard");
          router.refresh();
        } else {
          const missing = result.user?.missing_fields || result.missing_fields || [];
          if (missing.length) {
            toast.error(`${t("onboarding", "missingFields")}: ${formatMissingFields(missing, missingFieldLabels)}`);
          } else {
            toast.error(result.message || t("onboarding", "profileFailed"));
          }
          setStep(onboardingUiIndexForApiStep(finishAt, steps, finishAt));
        }
        return;
      }

      const returnedApiStep = Number(result.onboarding_step ?? apiStep);
      setStep(
        onboardingUiIndexAfterSubmit(apiStep, step, returnedApiStep, steps)
      );
      toast.success(t("common", "saved"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("common", "error"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleWelcomeNext = async () => {
    goToKey("personal");
    try {
      const apiStep = onboardingApiStepForKey("personal", steps, apiTotalSteps);
      const result = await postOnboarding({ step: apiStep }, t("onboarding", "stepFailed"));
      setUser(result.user);
      if (result.total_steps) {
        setApiTotalSteps(Number(result.total_steps));
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("onboarding", "stepFailed"));
    }
  };

  const handleInventoryNext = async (pending: PendingAsset[]) => {
    setSubmitting(true);
    try {
      for (const asset of pending) {
        const formData = new FormData();
        formData.set("name", asset.name);
        formData.set("description", asset.description || "");
        if (asset.photoFile) {
          formData.set("photo", asset.photoFile);
        }
        await portalApi.createInventory(formData);
      }

      if (pending.length > 0) {
        const refreshed = await fetch("/api/onboarding");
        const data = await refreshed.json();
        if (data.user) {
          setUser(data.user);
        }
      }

      const apiStep = onboardingApiStepForKey("inventory", steps, apiTotalSteps);
      await submitStep(apiStep, { step: apiStep });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("onboarding", "assetFailed"));
      setSubmitting(false);
    }
  };

  const handleSkip = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/onboarding-complete", { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || t("onboarding", "skipFailed"));
      }
      toast.success(t("onboarding", "skipped"));
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("onboarding", "skipFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">{t("common", "loading")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted/40 via-background to-primary/5">
      <header className="flex items-center justify-between border-b bg-white/80 px-4 py-3 backdrop-blur-sm">
        <AlterLogo width={120} height={32} />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleSkip} disabled={submitting}>
            {t("onboarding", "skip")}
          </Button>
          <Button variant="outline" size="sm" onClick={handleLogout}>
            {t("nav", "logout")}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold">{t("onboarding", "title")}</h1>
          <p className="text-muted-foreground">{t("onboarding", "subtitle")}</p>
        </div>

        <Card className="shadow-lg">
          <CardContent className="space-y-8 p-8">
            <div>
              <div className="mb-2 flex justify-between text-sm text-muted-foreground">
                <span>{t("onboarding", stepTitleKey[currentStepKey] || "title")}</span>
                <span>{progressLabel}</span>
              </div>
              <Progress value={progress} />
            </div>

            {currentStepKey === "welcome" && (
              <div className="space-y-4">
                <h3 className="text-xl font-bold">
                  {t("onboarding", "hello")}{welcomeName ? ` ${welcomeName}` : ""}
                </h3>
                <p className="leading-relaxed text-muted-foreground">{t("onboarding", "welcome")}</p>
                <div className="flex justify-end">
                  <Button onClick={handleWelcomeNext} disabled={submitting}>
                    {t("common", "next")}
                  </Button>
                </div>
              </div>
            )}

            {currentStepKey === "personal" && (
              <PersonalStep
                key={`personal-${user?.tckn ?? ""}-${user?.phone ?? ""}-${user?.extension ?? ""}`}
                user={user}
                disabled={submitting}
                onBack={() => goToKey("welcome")}
                onNext={(data) =>
                  submitStep(onboardingApiStepForKey("personal", steps, apiTotalSteps), data)
                }
              />
            )}
            {currentStepKey === "password" && (
              <PasswordStep
                disabled={submitting}
                onBack={() => goToKey("personal")}
                onNext={(data) =>
                  submitStep(onboardingApiStepForKey("password", steps, apiTotalSteps), data)
                }
              />
            )}
            {currentStepKey === "address" && (
              <AddressStep
                key={`address-${user?.home_address ?? ""}`}
                user={user}
                disabled={submitting}
                onBack={() => goToKey("password")}
                onNext={(data) =>
                  submitStep(onboardingApiStepForKey("address", steps, apiTotalSteps), data)
                }
              />
            )}
            {currentStepKey === "emergency" && (
              <EmergencyStep
                key={`emergency-${user?.emergency_contact_phone ?? ""}`}
                user={user}
                disabled={submitting}
                onBack={() => goToKey("address")}
                onNext={(data) =>
                  submitStep(onboardingApiStepForKey("emergency", steps, apiTotalSteps), data)
                }
              />
            )}
            {currentStepKey === "documents" && (
              <DocumentsStep
                user={user}
                disabled={submitting}
                onBack={() => goToKey("emergency")}
                onNext={(formData) =>
                  submitStep(onboardingApiStepForKey("documents", steps, apiTotalSteps), formData)
                }
              />
            )}
            {currentStepKey === "inventory" && (
              <InventoryStep
                user={user}
                disabled={submitting}
                onBack={() => goToKey("documents")}
                onNext={handleInventoryNext}
              />
            )}
            {currentStepKey === "complete" && (
              <CompleteStep
                disabled={submitting}
                user={user}
                labels={summaryLabels}
                missingLabels={missingFieldLabels}
                onBack={() => goToKey("inventory")}
                onFinish={() =>
                  submitStep(apiTotalSteps, { step: apiTotalSteps })
                }
              />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function StepActions({
  onBack,
  submitLabel,
  disabled,
}: {
  onBack: () => void;
  submitLabel?: string;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onBack} disabled={disabled}>
        {t("common", "back")}
      </Button>
      <Button type="submit" disabled={disabled}>
        {submitLabel || t("common", "next")}
      </Button>
    </div>
  );
}

function PersonalStep({
  user,
  onNext,
  onBack,
  disabled,
}: {
  user: User | null;
  onNext: (data: Record<string, string>) => void;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const personalSchema = useMemo(
    () => buildPersonalSchema(t("common", "required"), t("onboarding", "nationalIdInvalid")),
    [t]
  );
  const selectedLocation = matchWorkLocation(user?.location);
  const { register, control, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      birthday: user?.birthday || "",
      employment_at: user?.employment_at || "",
      blood_type: user?.blood_type || "",
      title: user?.title || "",
      phone: user?.phone || "",
      extension: user?.extension || "",
      location: selectedLocation,
      tckn: user?.tckn || "",
    },
  });

  const handlePersonalSubmit = handleSubmit((data) => {
    onNext(data);
  });

  return (
    <form onSubmit={handlePersonalSubmit} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "personalInfo")}</h3>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>{t("onboarding", "birthday")}</Label>
          <Input type="date" {...register("birthday")} />
          {errors.birthday && <p className="text-xs text-destructive">{errors.birthday.message as string}</p>}
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "employmentAt")}</Label>
          <Input type="date" {...register("employment_at")} />
          {errors.employment_at && <p className="text-xs text-destructive">{errors.employment_at.message as string}</p>}
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "bloodType")}</Label>
          <Select {...register("blood_type")} defaultValue={user?.blood_type || ""}>
            <option value="">{t("onboarding", "chooseBlood")}</option>
            {BLOOD_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
          {errors.blood_type && <p className="text-xs text-destructive">{errors.blood_type.message as string}</p>}
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "jobTitle")}</Label>
          <Input placeholder={t("onboarding", "jobHint")} {...register("title")} />
          {errors.title && <p className="text-xs text-destructive">{errors.title.message as string}</p>}
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "phone")}</Label>
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneInput
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                placeholder={t("onboarding", "phoneHint")}
              />
            )}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone.message as string}</p>}
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "extension")}</Label>
          <Input placeholder={t("onboarding", "extensionHint")} {...register("extension")} />
        </div>
        <div className="space-y-2">
          <Label>{t("onboarding", "location")}</Label>
          <Select {...register("location")} defaultValue={selectedLocation}>
            <option value="">{t("onboarding", "chooseLocation")}</option>
            {WORK_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Select>
          {errors.location && <p className="text-xs text-destructive">{errors.location.message as string}</p>}
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label>{t("onboarding", "nationalId")}</Label>
          <Input maxLength={11} placeholder="11111111111" {...register("tckn")} />
          {errors.tckn && <p className="text-xs text-destructive">{errors.tckn.message as string}</p>}
        </div>
      </div>
      <StepActions onBack={onBack} disabled={disabled} />
    </form>
  );
}

function PasswordStep({
  onNext,
  onBack,
  disabled,
}: {
  onNext: (data: Record<string, string>) => void;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const passwordSchema = useMemo(
    () => buildPasswordSchema(t("onboarding", "passwordShort"), t("onboarding", "passwordMismatch")),
    [t]
  );
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "step2")}</h3>
      <div className="space-y-2">
        <Label>{t("onboarding", "newPassword")}</Label>
        <Input type="password" {...register("password")} />
        {errors.password && <p className="text-xs text-destructive">{errors.password.message as string}</p>}
      </div>
      <div className="space-y-2">
        <Label>{t("onboarding", "passwordAgain")}</Label>
        <Input type="password" {...register("password_confirmation")} />
      </div>
      <StepActions onBack={onBack} disabled={disabled} />
    </form>
  );
}

function AddressStep({
  user,
  onNext,
  onBack,
  disabled,
}: {
  user: User | null;
  onNext: (data: Record<string, string>) => void;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const addressSchema = useMemo(() => buildAddressSchema(t("common", "required")), [t]);
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      home_address: user?.home_address || "",
    },
  });
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "address")}</h3>
      <Textarea placeholder={t("onboarding", "homeAddress")} {...register("home_address")} />
      <StepActions onBack={onBack} disabled={disabled} />
    </form>
  );
}

function EmergencyStep({
  user,
  onNext,
  onBack,
  disabled,
}: {
  user: User | null;
  onNext: (data: Record<string, string>) => void;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const emergencySchema = useMemo(() => buildEmergencySchema(t("common", "required")), [t]);
  const { register, control, handleSubmit } = useForm({
    resolver: zodResolver(emergencySchema),
    defaultValues: {
      emergency_contact_name: user?.emergency_contact_name || "",
      emergency_contact_phone: user?.emergency_contact_phone || "",
    },
  });
  return (
    <form onSubmit={handleSubmit(onNext)} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "emergency")}</h3>
      <div className="space-y-2">
        <Label>{t("onboarding", "contactName")}</Label>
        <Input {...register("emergency_contact_name")} />
      </div>
      <div className="space-y-2">
        <Label>{t("onboarding", "phone")}</Label>
        <Controller
          name="emergency_contact_phone"
          control={control}
          render={({ field }) => (
            <PhoneInput
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
              placeholder={t("onboarding", "phoneHint")}
            />
          )}
        />
      </div>
      <StepActions onBack={onBack} disabled={disabled} />
    </form>
  );
}

function DocumentsStep({
  user,
  onNext,
  onBack,
  disabled,
}: {
  user: User | null;
  onNext: (formData: FormData) => void;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const documentLabels: Record<string, string> = {
    photo: t("onboarding", "photo"),
    cv: t("onboarding", "cv"),
    diploma_document: t("onboarding", "diploma"),
    chamber_registration_document: t("onboarding", "chamber"),
    notarized_signature_statement: t("onboarding", "signature"),
    work_experience_proof_documents: t("onboarding", "experience"),
  };
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    onNext(new FormData(form));
  };

  const uploadedLabels: string[] = [];
  if (user?.photo_url) uploadedLabels.push(t("onboarding", "photo"));
  if (user?.cv_url) uploadedLabels.push(t("onboarding", "cv"));
  if (user?.diploma_document_url) uploadedLabels.push(t("onboarding", "diploma"));
  if (user?.chamber_registration_document_url) uploadedLabels.push(t("onboarding", "chamber"));
  if (user?.notarized_signature_statement_url) uploadedLabels.push(t("onboarding", "signature"));
  if (user?.work_experience_proof_documents_url) uploadedLabels.push(t("onboarding", "experience"));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "step3")}</h3>
      <p className="text-sm text-muted-foreground">
        {t("onboarding", "docsOptional")}
      </p>
      {uploadedLabels.length > 0 && (
        <p className="text-sm text-emerald-700">
          {t("onboarding", "uploadedDocs")}: {uploadedLabels.join(", ")}
        </p>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {ONBOARDING_DOCUMENT_FIELDS.map(({ name, accept }) => (
          <div key={name} className="space-y-2">
            <Label>{documentLabels[name] || name}</Label>
            <Input type="file" name={name} accept={accept} />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={disabled}>
          {t("common", "back")}
        </Button>
        <Button type="submit" disabled={disabled}>
          {t("common", "next")}
        </Button>
      </div>
    </form>
  );
}

type PendingAsset = {
  id: string;
  name: string;
  description?: string;
  photoFile?: File;
  photoPreview?: string;
};

function InventoryStep({
  user,
  onNext,
  onBack,
  disabled,
}: {
  user: User | null;
  onNext: (pending: PendingAsset[]) => void | Promise<void>;
  onBack: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const [pending, setPending] = useState<PendingAsset[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const saved = filterDisplayInventories(user?.inventories || []);

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoFile(file || null);
    setPhotoPreview(file ? URL.createObjectURL(file) : null);
  };

  const addAsset = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error(t("onboarding", "assetNameRequired"));
      return;
    }
    const id = `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    setPending((current) => [
      ...current,
      {
        id,
        name: trimmed,
        description: description.trim() || undefined,
        photoFile: photoFile || undefined,
        photoPreview: photoPreview || undefined,
      },
    ]);
    setName("");
    setDescription("");
    setPhotoFile(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview(null);
  };

  const removePending = (id: string) => {
    setPending((current) => {
      const item = current.find((asset) => asset.id === id);
      if (item?.photoPreview) URL.revokeObjectURL(item.photoPreview);
      return current.filter((asset) => asset.id !== id);
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onNext(pending);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "inventory")}</h3>
      <p className="text-sm text-muted-foreground">
        {t("onboarding", "assetHint")}
      </p>

      {saved.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t("onboarding", "savedAssets")}</p>
          <ul className="space-y-2">
            {saved.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-md border p-3 text-sm"
              >
                {item.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.photo_url}
                    alt={item.name || t("settings", "asset")}
                    className="h-14 w-14 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded bg-muted text-muted-foreground">
                    📷
                  </div>
                )}
                <div className="min-w-0">
                  <span>{item.name}</span>
                  {item.description ? (
                    <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">
                      {item.description}
                    </pre>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="asset-name">{t("onboarding", "assetName")}</Label>
          <Input
            id="asset-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("onboarding", "assetExample")}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="asset-description">{t("fields", "description")}</Label>
          <Textarea
            id="asset-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={6}
            className="font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="asset-photo">{t("onboarding", "photoOptional")}</Label>
          <Input
            id="asset-photo"
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
          />
        </div>
        <div className="flex items-end">
          {photoPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoPreview}
              alt={t("common", "preview")}
              className="mr-3 h-14 w-14 rounded object-cover"
            />
          )}
          <Button type="button" variant="secondary" onClick={addAsset} disabled={disabled}>
            {t("onboarding", "addAsset")}
          </Button>
        </div>
      </div>

      {pending.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">{t("onboarding", "pendingAssets")}</p>
          <ul className="space-y-2">
            {pending.map((asset) => (
              <li
                key={asset.id}
                className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  {asset.photoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.photoPreview}
                      alt={asset.name}
                      className="h-14 w-14 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded bg-muted text-muted-foreground">
                      📷
                    </div>
                  )}
                  <div className="min-w-0">
                    <span>{asset.name}</span>
                    {asset.description ? (
                      <pre className="mt-1 whitespace-pre-wrap break-words font-mono text-xs text-muted-foreground">
                        {asset.description}
                      </pre>
                    ) : null}
                  </div>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removePending(asset.id)}
                  disabled={disabled}
                >
                  {t("common", "delete")}
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={disabled}>
          {t("common", "back")}
        </Button>
        <Button type="submit" disabled={disabled}>
          {t("common", "next")}
        </Button>
      </div>
    </form>
  );
}

function CompleteStep({
  user,
  labels,
  missingLabels,
  onBack,
  onFinish,
  disabled,
}: {
  user: User | null;
  labels: Record<string, string>;
  missingLabels: Record<string, string>;
  onBack: () => void;
  onFinish: () => void;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const missing = user?.missing_fields || [];
  const summary = buildOnboardingSummary(user, labels);

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">{t("onboarding", "step7")}</h3>
      <p className="text-sm text-muted-foreground">
        {t("onboarding", "summaryHint")}
      </p>

      <div className="space-y-4 rounded-md border bg-muted/20 p-4">
        {summary.map((section) => (
          <div key={section.title} className="space-y-1">
            <p className="text-sm font-medium">{section.title}</p>
            <ul className="space-y-0.5 text-sm text-muted-foreground">
              {section.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {missing.length > 0 ? (
        <p className="text-sm text-amber-700">
          {t("onboarding", "missingFields")}: {formatMissingFields(missing, missingLabels)}
        </p>
      ) : (
        <p className="text-sm text-emerald-700">
          {t("onboarding", "allComplete")}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onBack} disabled={disabled}>
          {t("common", "back")}
        </Button>
        <Button type="button" onClick={onFinish} disabled={disabled}>
          {t("onboarding", "finish")}
        </Button>
      </div>
    </div>
  );
}
