export type PhoneCountry = {
  code: string;
  dial: string;
  name: string;
};

/** TR → UZ → PK → GB → Avrupa → UA → RU → US → CA → Diğer */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { code: "TR", dial: "90", name: "Türkiye" },
  { code: "UZ", dial: "998", name: "Özbekistan" },
  { code: "PK", dial: "92", name: "Pakistan" },
  { code: "GB", dial: "44", name: "İngiltere" },
  { code: "DE", dial: "49", name: "Almanya" },
  { code: "AD", dial: "376", name: "Andorra" },
  { code: "AL", dial: "355", name: "Arnavutluk" },
  { code: "AT", dial: "43", name: "Avusturya" },
  { code: "BE", dial: "32", name: "Belçika" },
  { code: "BY", dial: "375", name: "Belarus" },
  { code: "BA", dial: "387", name: "Bosna-Hersek" },
  { code: "BG", dial: "359", name: "Bulgaristan" },
  { code: "CZ", dial: "420", name: "Çekya" },
  { code: "DK", dial: "45", name: "Danimarka" },
  { code: "EE", dial: "372", name: "Estonya" },
  { code: "FI", dial: "358", name: "Finlandiya" },
  { code: "FR", dial: "33", name: "Fransa" },
  { code: "HR", dial: "385", name: "Hırvatistan" },
  { code: "NL", dial: "31", name: "Hollanda" },
  { code: "IE", dial: "353", name: "İrlanda" },
  { code: "ES", dial: "34", name: "İspanya" },
  { code: "SE", dial: "46", name: "İsveç" },
  { code: "CH", dial: "41", name: "İsviçre" },
  { code: "IT", dial: "39", name: "İtalya" },
  { code: "IS", dial: "354", name: "İzlanda" },
  { code: "ME", dial: "382", name: "Karadağ" },
  { code: "CY", dial: "357", name: "Kıbrıs" },
  { code: "XK", dial: "383", name: "Kosova" },
  { code: "LV", dial: "371", name: "Letonya" },
  { code: "LI", dial: "423", name: "Liechtenstein" },
  { code: "LT", dial: "370", name: "Litvanya" },
  { code: "LU", dial: "352", name: "Lüksemburg" },
  { code: "HU", dial: "36", name: "Macaristan" },
  { code: "MT", dial: "356", name: "Malta" },
  { code: "MD", dial: "373", name: "Moldova" },
  { code: "MC", dial: "377", name: "Monako" },
  { code: "MK", dial: "389", name: "Kuzey Makedonya" },
  { code: "NO", dial: "47", name: "Norveç" },
  { code: "PL", dial: "48", name: "Polonya" },
  { code: "PT", dial: "351", name: "Portekiz" },
  { code: "RO", dial: "40", name: "Romanya" },
  { code: "SM", dial: "378", name: "San Marino" },
  { code: "RS", dial: "381", name: "Sırbistan" },
  { code: "SK", dial: "421", name: "Slovakya" },
  { code: "SI", dial: "386", name: "Slovenya" },
  { code: "VA", dial: "379", name: "Vatikan" },
  { code: "GR", dial: "30", name: "Yunanistan" },
  { code: "UA", dial: "380", name: "Ukrayna" },
  { code: "RU", dial: "7", name: "Rusya" },
  { code: "US", dial: "1", name: "Amerika" },
  { code: "CA", dial: "1", name: "Kanada" },
  { code: "OTHER", dial: "", name: "Diğer" },
];

export function onlyDigits(value: string): string {
  return String(value || "").replace(/\D+/g, "");
}

export function formatTurkeyNational(digits: string): string {
  const d = onlyDigits(digits).slice(0, 10);
  const parts = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)].filter(Boolean);
  return parts.join(" ");
}

export function composePhone(countryCode: string, national: string): string {
  const country = PHONE_COUNTRIES.find((item) => item.code === countryCode) || PHONE_COUNTRIES[0];
  if (country.code === "TR") {
    const formatted = formatTurkeyNational(national);
    return formatted ? `+90 ${formatted}` : "";
  }
  if (country.code === "OTHER") {
    return String(national || "").trim();
  }
  const rest = String(national || "").trim();
  if (!rest) return "";
  return `+${country.dial} ${rest}`.replace(/\s+/g, " ").trim();
}

function stripDialPrefix(raw: string, dial: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith(`+${dial}`)) {
    return trimmed.slice(dial.length + 1).trim();
  }
  if (trimmed.startsWith(`00${dial}`)) {
    return trimmed.slice(dial.length + 2).trim();
  }
  const digits = onlyDigits(trimmed);
  if (digits.startsWith(dial)) {
    return digits.slice(dial.length);
  }
  return trimmed;
}

export function parsePhone(value?: string | null): { countryCode: string; national: string } {
  const raw = String(value || "").trim();
  if (!raw) {
    return { countryCode: "TR", national: "" };
  }

  // Turkey: always strip +90 / 0090 / leading 90 from the stored value.
  if (raw.startsWith("+90") || raw.startsWith("0090") || raw.startsWith("90 ")) {
    return { countryCode: "TR", national: formatTurkeyNational(stripDialPrefix(raw, "90")) };
  }

  const digits = onlyDigits(raw);

  // Local TR forms: 05XXXXXXXXX or 5XXXXXXXXX while typing / stored without +.
  if (!raw.startsWith("+") && !raw.startsWith("00")) {
    if (digits.startsWith("0") && digits.length >= 11) {
      return { countryCode: "TR", national: formatTurkeyNational(digits.slice(1)) };
    }
    if (digits.length > 0 && digits.length <= 10) {
      return { countryCode: "TR", national: formatTurkeyNational(digits) };
    }
  }

  const sorted = [...PHONE_COUNTRIES]
    .filter((item) => item.dial)
    .sort((a, b) => {
      const byLen = b.dial.length - a.dial.length;
      if (byLen !== 0) return byLen;
      // Same dial (US/CA +1): prefer Amerika.
      if (a.code === "US") return -1;
      if (b.code === "US") return 1;
      return 0;
    });

  for (const country of sorted) {
    if (
      raw.startsWith(`+${country.dial}`) ||
      raw.startsWith(`00${country.dial}`) ||
      (digits.startsWith(country.dial) && digits.length > country.dial.length)
    ) {
      const rest = stripDialPrefix(raw, country.dial);
      if (country.code === "TR") {
        return { countryCode: "TR", national: formatTurkeyNational(rest) };
      }
      return { countryCode: country.code, national: rest };
    }
  }

  if (raw.startsWith("+") || raw.startsWith("00")) {
    return { countryCode: "OTHER", national: raw };
  }

  return { countryCode: "TR", national: formatTurkeyNational(digits) };
}

export function isTurkeyPhoneComplete(value?: string | null): boolean {
  const parsed = parsePhone(value);
  if (parsed.countryCode !== "TR") {
    return Boolean(String(value || "").trim());
  }
  return onlyDigits(parsed.national).length === 10;
}
