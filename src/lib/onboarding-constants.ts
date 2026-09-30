import type { OnboardingStep, User } from "@/types";
import { filterDisplayInventories } from "@/lib/inventory-utils";

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "0+", "0-"] as const;

export const WORK_LOCATIONS = [
  "Adana",
  "Amasya",
  "Samsun",
  "Aydın",
  "Bursa",
  "Edirne",
  "Balıkesir",
  "Yozgat",
  "Manisa",
  "Seyhan",
  "Rize",
  "Guzar",
  "Kasan",
  "Düzce",
  "Buhara",
  "Ankara",
  "İzmir",
  "Sakarya",
  "Kilis Adıyaman Mardin",
  "Kars",
  "Batı Karadeniz Havzası",
] as const;

export const ONBOARDING_DOCUMENT_FIELDS = [
  { name: "photo", label: "Profil Fotoğrafı", accept: "image/*" },
  { name: "cv", label: "CV", accept: ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  { name: "diploma_document", label: "Diploma", accept: ".pdf,.doc,.docx,image/*" },
  { name: "chamber_registration_document", label: "Oda Kayıt Belgesi", accept: ".pdf,.doc,.docx,image/*" },
  { name: "notarized_signature_statement", label: "Noter Onaylı İmza Beyannamesi", accept: ".pdf,.doc,.docx,image/*" },
  { name: "work_experience_proof_documents", label: "İş Deneyimi Belge(ler)i", accept: ".pdf,.doc,.docx,image/*" },
] as const;

export const ONBOARDING_STEPS = [
  { key: "welcome", title: "Hoş Geldiniz" },
  { key: "personal", title: "Kişisel Bilgiler" },
  { key: "password", title: "Şifre" },
  { key: "address", title: "Adres" },
  { key: "emergency", title: "Acil Durum" },
  { key: "documents", title: "Belgeler" },
  { key: "inventory", title: "Demirbaş" },
  { key: "complete", title: "Tamamlandı" },
] as const;

export const ONBOARDING_TOTAL_STEPS = ONBOARDING_STEPS.length;

export function resolveOnboardingSteps(apiSteps?: OnboardingStep[]): OnboardingStep[] {
  return apiSteps?.length ? [...apiSteps] : [...ONBOARDING_STEPS];
}

export function onboardingStepIndex(steps: OnboardingStep[], key: string): number {
  return steps.findIndex((step) => step.key === key);
}

export function onboardingApiStepForKey(
  key: string,
  steps: OnboardingStep[],
  apiTotalSteps: number
): number {
  if (key === "complete") {
    return apiTotalSteps;
  }
  const index = onboardingStepIndex(steps, key);
  if (index < 0) {
    return 1;
  }
  const uiStep = index + 1;
  return Math.min(uiStep, apiTotalSteps);
}

export function onboardingUiIndexForApiStep(
  apiStep: number,
  steps: OnboardingStep[],
  apiTotalSteps: number
): number {
  if (apiStep >= apiTotalSteps) {
    const completeIndex = onboardingStepIndex(steps, "complete");
    if (completeIndex >= 0) {
      return completeIndex;
    }
  }
  return Math.min(Math.max(0, apiStep - 1), steps.length - 1);
}

export function onboardingUiIndexAfterSubmit(
  _submittedApiStep: number,
  currentUiIndex: number,
  _returnedApiStep: number,
  steps: OnboardingStep[]
): number {
  return Math.min(currentUiIndex + 1, steps.length - 1);
}

export function onboardingProgressTotal(steps: OnboardingStep[]): number {
  const completeIndex = onboardingStepIndex(steps, "complete");
  return completeIndex > 0 ? completeIndex : Math.max(steps.length - 1, 1);
}

export function isOnboardingCompleteStep(steps: OnboardingStep[], uiIndex: number): boolean {
  return steps[uiIndex]?.key === "complete";
}

export function onboardingProgressLabel(
  uiIndex: number,
  steps: OnboardingStep[],
  completeLabel = "Tamamlandı"
): string {
  if (isOnboardingCompleteStep(steps, uiIndex)) {
    return completeLabel;
  }
  const total = onboardingProgressTotal(steps);
  return `${Math.min(uiIndex + 1, total)} / ${total}`;
}

export function onboardingProgressValue(uiIndex: number, steps: OnboardingStep[]): number {
  if (isOnboardingCompleteStep(steps, uiIndex)) {
    return 100;
  }
  const total = onboardingProgressTotal(steps);
  return (Math.min(uiIndex + 1, total) / total) * 100;
}

export const ONBOARDING_FIELD_LABELS: Record<string, string> = {
  birthday: "Doğum tarihi",
  employment_at: "İşe giriş tarihi",
  blood_type: "Kan grubu",
  title: "Ünvan",
  phone: "Telefon",
  location: "Konum",
  tckn: "TC Kimlik No",
  home_address: "Ev adresi",
  emergency_contact_name: "Acil durum kişisi",
  emergency_contact_phone: "Acil durum telefonu",
};

export type OnboardingSummarySection = {
  title: string;
  lines: string[];
};

export function buildOnboardingSummary(
  user: User | null,
  labels?: Partial<Record<string, string>>
): OnboardingSummarySection[] {
  if (!user) return [];
  const text = (key: string, fallback: string) => labels?.[key] || fallback;

  const sections: OnboardingSummarySection[] = [];

  const personalLines = [
    user.title && `${text("jobTitle", "Ünvan")}: ${user.title}`,
    user.phone && `${text("phone", "Telefon")}: ${user.phone}`,
    user.extension && `${text("extension", "Dahili Numara")}: ${user.extension}`,
    user.birthday && `${text("birthday", "Doğum tarihi")}: ${user.birthday}`,
    user.employment_at && `${text("employmentShort", "İşe giriş")}: ${user.employment_at}`,
    user.blood_type && `${text("bloodType", "Kan grubu")}: ${user.blood_type}`,
    user.location && `${text("location", "Konum")}: ${user.location}`,
    user.tckn && `${text("nationalId", "TC Kimlik No")}: ${user.tckn}`,
  ].filter(Boolean) as string[];

  if (personalLines.length) {
    sections.push({ title: text("personalInfo", "Kişisel Bilgiler"), lines: personalLines });
  }

  if (user.home_address) {
    sections.push({
      title: text("address", "Adres"),
      lines: [`${text("homeAddress", "Ev adresi")}: ${user.home_address}`],
    });
  }

  const emergencyLines = [
    user.emergency_contact_name && `${text("contactShort", "Kişi")}: ${user.emergency_contact_name}`,
    user.emergency_contact_phone && `${text("phone", "Telefon")}: ${user.emergency_contact_phone}`,
  ].filter(Boolean) as string[];

  if (emergencyLines.length) {
    sections.push({ title: text("emergency", "Acil Durum"), lines: emergencyLines });
  }

  const documentKeys: Record<string, string> = {
    photo: "photo",
    cv: "cv",
    diploma_document: "diploma",
    chamber_registration_document: "chamber",
    notarized_signature_statement: "signature",
    work_experience_proof_documents: "experience",
  };
  const documentLines = ONBOARDING_DOCUMENT_FIELDS.map(({ name, label }) => {
    const urlKey = `${name}_url` as keyof User;
    const url = user[urlKey];
    const docLabel = text(documentKeys[name] || name, label);
    return typeof url === "string" && url ? `${docLabel}: ${text("uploaded", "Yüklendi")}` : null;
  }).filter(Boolean) as string[];

  if (documentLines.length) {
    sections.push({ title: text("documents", "Belgeler"), lines: documentLines });
  } else {
    sections.push({ title: text("documents", "Belgeler"), lines: [text("noDocuments", "Yüklenmiş belge yok")] });
  }

  const inventories = filterDisplayInventories(user.inventories || []);
  if (inventories.length) {
    sections.push({
      title: text("inventory", "Demirbaş"),
      lines: inventories.map((item) => item.name || "—"),
    });
  } else {
    sections.push({ title: text("inventory", "Demirbaş"), lines: [text("noAssets", "Kayıtlı demirbaş yok")] });
  }

  return sections;
}

export function matchWorkLocation(userLocation?: string | null): string {
  const trimmed = (userLocation || "").trim();
  if (!trimmed) return "";
  const normalized = trimmed.toLocaleLowerCase("tr-TR");
  const match = WORK_LOCATIONS.find((loc) => loc.toLocaleLowerCase("tr-TR") === normalized);
  return match || "";
}

export function formatMissingFields(
  fields: string[],
  labels?: Partial<Record<string, string>>
): string {
  return fields
    .map((field) => labels?.[field] || ONBOARDING_FIELD_LABELS[field] || field)
    .join(", ");
}
