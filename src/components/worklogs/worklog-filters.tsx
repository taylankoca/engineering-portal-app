"use client";

import { DateInput } from "@/components/ui/date-input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useI18n } from "@/i18n/context";

export type WorklogPersonOption = {
  id: number;
  name: string;
};

export function worklogDay(value?: string | null): string {
  return String(value || "").slice(0, 10);
}

export function worklogInDateRange(day: string, from: string, to: string): boolean {
  if (!day) return !from && !to;
  if (from && day < from) return false;
  if (to && day > to) return false;
  return true;
}

export function WorklogFilters({
  from,
  to,
  personId,
  people,
  onFrom,
  onTo,
  onPerson,
}: {
  from: string;
  to: string;
  personId: string;
  people: WorklogPersonOption[];
  onFrom: (value: string) => void;
  onTo: (value: string) => void;
  onPerson: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label className="text-xs">{t("fields", "start")}</Label>
        <DateInput value={from} onChange={(event) => onFrom(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("fields", "end")}</Label>
        <DateInput value={to} onChange={(event) => onTo(event.target.value)} />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">{t("fields", "person")}</Label>
        <Select className="w-56" value={personId} onChange={(event) => onPerson(event.target.value)}>
          <option value="">{t("common", "allPeople")}</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {person.name}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
