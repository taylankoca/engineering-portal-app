const BY_KEY: Record<string, string> = {
  tarih: "fieldDate",
  saat: "fieldTime",
  personel_adi_soyadi: "fieldName",
  personel_gorevi: "fieldJob",
  Date: "fieldDate",
  Tarih: "fieldDate",
  Time: "fieldTime",
  Saat: "fieldTime",
  "Name Surname": "fieldName",
  "Adı Soyadı": "fieldName",
  Occupation: "fieldJob",
  Görevi: "fieldJob",
  izin_baslangic_tarihi: "fieldLeaveStart",
  "İzin Başlangıç Tarihi": "fieldLeaveStart",
  izin_bitis_tarihi: "fieldLeaveEnd",
  "İzin Bitiş Tarihi": "fieldLeaveEnd",
  izin_turu: "fieldLeaveType",
  "İzin Türü": "fieldLeaveType",
  aciklama: "fieldDescription",
  Açıklama: "fieldDescription",
  seyahat_baslangic_tarihi: "fieldTravelStart",
  "Seyahat Başlangıç Tarihi": "fieldTravelStart",
  seyahat_bitis_tarihi: "fieldTravelEnd",
  "Seyahat Bitiş Tarihi": "fieldTravelEnd",
  gidilecek_yer: "fieldDestination",
  "Gidilecek Yer": "fieldDestination",
  gerekce: "fieldReason",
  Gerekçe: "fieldReason",
  avans_gerekce: "fieldReason",
  tutar: "fieldAmount",
  Tutar: "fieldAmount",
  konum: "fieldLocation",
  Konum: "fieldLocation",
  konum_ayrintisi: "fieldLocationDetail",
  "Konum ayrıntısı": "fieldLocationDetail",
  zoom_linki: "fieldZoom",
  "Zoom bağlantısı": "fieldZoom",
  toplanti_tarihi: "fieldMeetingDate",
  "Toplantı tarihi": "fieldMeetingDate",
  toplanti_saati: "fieldMeetingTime",
  "Toplantı saati": "fieldMeetingTime",
  tahmini_sure: "fieldDuration",
  "Tahmini süre": "fieldDuration",
};

const BY_OPTION: Record<string, string> = {
  Yıllık: "optAnnual",
  Ücretsiz: "optUnpaid",
  Ofis: "optOffice",
  Saha: "optSite",
  Zoom: "optZoom",
  Diğer: "optOther",
  "30 dakika": "opt30",
  "60 dakika": "opt60",
  "90 dakika": "opt90",
  "120 dakika": "opt120",
  "180 dakika": "opt180",
  "240 dakika": "opt240",
  "300 dakika": "opt300",
  "360 dakika": "opt360",
  "Yarım gün": "optHalfDay",
  "Tüm gün": "optFullDay",
};

type FormTranslate = (section: "forms", key: string) => string;

export function localizedFormFieldLabel(
  keyOrName: string,
  fallback: string,
  translate: FormTranslate
): string {
  const key = BY_KEY[keyOrName];
  return key ? translate("forms", key) : fallback;
}

export function localizedFormOption(value: string, translate: FormTranslate): string {
  const key = BY_OPTION[value.trim()];
  return key ? translate("forms", key) : value;
}

const FORM_TITLES: Record<string, string> = {
  "izin-formu": "titleLeave",
  "seyahat-formu": "titleTravel",
  "toplanti-formu": "titleMeeting",
  "avans-formu": "titleAdvance",
};

export function localizedFormTitle(code: string, fallback: string, translate: FormTranslate): string {
  const key = FORM_TITLES[code];
  return key ? translate("forms", key) : fallback;
}

const LAYER_TITLES: Record<string, string> = {
  izin: "layerLeave",
  seyahat: "layerTravel",
  gorev: "layerTask",
  "ozel-gun": "layerSpecial",
  ozelgun: "layerSpecial",
  toplanti: "layerMeeting",
  "is-programi-teslim": "layerWorkProgramme",
};

export function localizedLayerTitle(
  slug: string | null | undefined,
  fallback: string,
  translate: (section: "calendar", key: string) => string
): string {
  const key = LAYER_TITLES[(slug || "").toLowerCase()];
  return key ? translate("calendar", key) : fallback;
}
