export type CommunicationTagKey =
  | "acil_cevap"
  | "cevap_bekliyor"
  | "cevaplandi"
  | "bilgi"
  | "onemli"
  | "incelenecek"
  | "takipte"
  | "yonetime"
  | "arsiv";

export type CommunicationTag = {
  key: CommunicationTagKey | string;
  label: string;
  color: string;
};

export const COMMUNICATION_TAG_CATALOG: CommunicationTag[] = [
  { key: "acil_cevap", label: "Acil cevaplanacak", color: "#DC2626" },
  { key: "cevap_bekliyor", label: "Cevap bekliyor", color: "#EA580C" },
  { key: "cevaplandi", label: "Cevaplandı", color: "#16A34A" },
  { key: "bilgi", label: "Bilgi amaçlı", color: "#2563EB" },
  { key: "onemli", label: "Önemli", color: "#CA8A04" },
  { key: "incelenecek", label: "İncelenecek", color: "#0D9488" },
  { key: "takipte", label: "Takipte", color: "#7C3AED" },
  { key: "yonetime", label: "Yönetime iletildi", color: "#1E3A5F" },
  { key: "arsiv", label: "Arşiv", color: "#64748B" },
];

const TAG_I18N_KEYS: Record<string, string> = {
  acil_cevap: "tagAcilCevap",
  cevap_bekliyor: "tagCevapBekliyor",
  cevaplandi: "tagCevaplandi",
  bilgi: "tagBilgi",
  onemli: "tagOnemli",
  incelenecek: "tagIncelenecek",
  takipte: "tagTakipte",
  yonetime: "tagYonetime",
  arsiv: "tagArsiv",
};

export function localizedTagLabel(
  tag: Pick<CommunicationTag, "key" | "label">,
  translate: (section: "correspondence", key: string) => string
): string {
  const key = TAG_I18N_KEYS[String(tag.key || "")];
  return key ? translate("correspondence", key) : tag.label;
}

export function resolveAvailableTags(available?: CommunicationTag[] | null): CommunicationTag[] {
  if (available && available.length > 0) return available;
  return COMMUNICATION_TAG_CATALOG;
}

export function tagChipStyle(color: string): { backgroundColor: string; color: string; borderColor: string } {
  return {
    backgroundColor: `${color}1A`,
    color,
    borderColor: `${color}66`,
  };
}
