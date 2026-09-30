import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getInitials(firstName?: string | null, lastName?: string | null) {
  const first = (firstName || "").charAt(0);
  const last = (lastName || "").charAt(0);
  const initials = `${first}${last}`.toUpperCase();
  return initials || "?";
}

function parseAppDate(date: string): Date {
  const normalized = date.includes("T") ? date : date.replace(" ", "T");
  return new Date(normalized);
}

export function formatDate(date: string | null | undefined, locale = "tr-TR") {
  if (!date) return "—";
  const parsed = parseAppDate(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(locale);
}

/** Trello-style activity timestamp: `12 Eyl 2025 19:10` */
export function formatActivityDate(date: string | null | undefined) {
  if (!date) return "—";
  const d = parseAppDate(date);
  if (Number.isNaN(d.getTime())) return "—";

  const months = [
    "Oca",
    "Şub",
    "Mar",
    "Nis",
    "May",
    "Haz",
    "Tem",
    "Ağu",
    "Eyl",
    "Eki",
    "Kas",
    "Ara",
  ];
  const day = d.getDate();
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} ${hours}:${minutes}`;
}

export function formatTaskWhen(value?: string | null): string {
  if (!value) return "";
  const formatted = formatActivityDate(value);
  if (formatted === "—") return "";
  return formatted.endsWith(" 00:00") ? formatted.slice(0, -6) : formatted;
}

export function taskDatePart(value?: string | null): string {
  if (!value) return "";
  const parsed = parseAppDate(value);
  if (Number.isNaN(parsed.getTime())) return "";
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${parsed.getFullYear()}-${month}-${day}`;
}

export function taskTimePart(value?: string | null): string {
  if (!value) return "";
  const parsed = parseAppDate(value);
  if (Number.isNaN(parsed.getTime())) return "";
  if (parsed.getHours() === 0 && parsed.getMinutes() === 0) return "";
  return `${String(parsed.getHours()).padStart(2, "0")}:${String(parsed.getMinutes()).padStart(2, "0")}`;
}

export function composeTaskMoment(date: string, time: string): string | null {
  const day = date.trim();
  if (!day) return null;
  const clock = time.trim();
  return clock ? `${day}T${clock}` : day;
}
