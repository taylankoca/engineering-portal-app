"use client";

import { DateInput } from "@/components/ui/date-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useI18n } from "@/i18n/context";

export function TaskScheduleFields({
  startDate,
  startTime,
  endDate,
  endTime,
  onStartDate,
  onStartTime,
  onEndDate,
  onEndTime,
}: {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  onStartDate: (value: string) => void;
  onStartTime: (value: string) => void;
  onEndDate: (value: string) => void;
  onEndTime: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="space-y-2">
        <Label>{t("fields", "startDate")}</Label>
        <DateInput value={startDate} onChange={(event) => onStartDate(event.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>{t("fields", "startTime")}</Label>
        <Input
          type="time"
          value={startTime}
          disabled={!startDate}
          onChange={(event) => onStartTime(event.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>{t("fields", "dueDate")} *</Label>
        <DateInput value={endDate} required onChange={(event) => onEndDate(event.target.value)} />
      </div>
      <div className="space-y-2">
        <Label>{t("fields", "dueTime")}</Label>
        <Input type="time" value={endTime} onChange={(event) => onEndTime(event.target.value)} />
      </div>
    </div>
  );
}
