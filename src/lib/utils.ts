import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { getAppDateLocale } from "@/i18n/date-locale";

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

export function formatDate(date: string | null | undefined, locale?: string) {
  if (!date) return "—";
  const parsed = parseAppDate(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString(locale || getAppDateLocale());
}

export function formatDateTime(date: string | null | undefined, locale?: string) {
  if (!date) return "—";
  const parsed = parseAppDate(date);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString(locale || getAppDateLocale(), {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** Trello-style activity timestamp, locale-aware. */
export function formatActivityDate(date: string | null | undefined, locale?: string) {
  if (!date) return "—";
  const d = parseAppDate(date);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString(locale || getAppDateLocale(), {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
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
