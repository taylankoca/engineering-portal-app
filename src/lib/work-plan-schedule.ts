import type { WorkPlanItem } from "@/types";

export type ScheduleStance = "ahead" | "behind" | "on_track" | "done" | "unknown";

export type ScheduleInsight = {
  stance: ScheduleStance;
  /** Positive = days left / ahead; negative = days late */
  days: number | null;
  milestone: "start" | "submit" | "approve" | "done" | "none";
  expectedOn: string | null;
  actualOn: string | null;
};

/** Derived plan / calculated / realized dates for one work-programme row. */
export type WorkPlanDerivedDates = {
  startPlanned: string | null;
  startRealized: string | null;
  startDone: boolean;
  deliveryDays: number | null;
  /** Original / stored planned delivery (submitted_on), or from planned start + days */
  deliveryPlanned: string | null;
  /** Recalculated: realized start + delivery days */
  deliveryRecalculated: string | null;
  deliveryRealized: string | null;
  deliveryDone: boolean;
  approvalDays: number | null;
  /** Static reference: planned delivery + approval days (approved_on) */
  approvalPlanned: string | null;
  /** Dynamic: realized delivery + approval days */
  approvalCalculated: string | null;
  approvalRealized: string | null;
  approvalDone: boolean;
};

function todayIstanbul(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function dayOnly(value?: string | null): string | null {
  if (!value) return null;
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match?.[1] || null;
}

export function addDays(iso: string, days: number): string {
  const base = Date.parse(`${iso}T12:00:00`);
  if (!Number.isFinite(base)) return iso;
  const next = new Date(base + days * 86400000);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, "0");
  const d = String(next.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function diffDays(from: string, to: string): number {
  const a = Date.parse(`${from}T12:00:00`);
  const b = Date.parse(`${to}T12:00:00`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400000);
}

/**
 * Planlanan / hesaplanan / gerçekleşen tarihler.
 * Gerçekleşme tarihi doluysa o aşama gerçekleşmiştir.
 */
export function workPlanDerivedDates(item: WorkPlanItem): WorkPlanDerivedDates {
  const startPlanned = dayOnly(item.start_date);
  const startRealized = dayOnly(item.start_actual_on);
  const deliveryDays =
    item.delivery_days === null || item.delivery_days === undefined
      ? null
      : Number(item.delivery_days);
  const approvalDays =
    item.approval_days === null || item.approval_days === undefined
      ? null
      : Number(item.approval_days);

  const deliveryFromPlannedStart =
    startPlanned != null && deliveryDays != null ? addDays(startPlanned, deliveryDays) : null;
  const deliveryRecalculated =
    startRealized != null && deliveryDays != null ? addDays(startRealized, deliveryDays) : null;

  const deliveryPlanned =
    dayOnly(item.submitted_on) || deliveryRecalculated || deliveryFromPlannedStart;

  const deliveryRealized = dayOnly(item.submitted_actual_on);

  const approvalFromPlannedDelivery =
    deliveryPlanned != null && approvalDays != null ? addDays(deliveryPlanned, approvalDays) : null;
  const approvalPlanned = dayOnly(item.approved_on) || approvalFromPlannedDelivery;

  const approvalCalculated =
    deliveryRealized != null && approvalDays != null
      ? addDays(deliveryRealized, approvalDays)
      : null;

  const approvalRealized = dayOnly(item.approved_actual_on);

  return {
    startPlanned,
    startRealized,
    startDone: Boolean(startRealized),
    deliveryDays,
    deliveryPlanned,
    deliveryRecalculated,
    deliveryRealized,
    deliveryDone: Boolean(deliveryRealized),
    approvalDays,
    approvalPlanned,
    approvalCalculated,
    approvalRealized,
    approvalDone: Boolean(approvalRealized),
  };
}

/**
 * Payload dates after editing stages in the modal.
 * - Plandaki sunuluş = gerçekleşen başlangıç + teslim süresi (yoksa plan başlangıç + süre)
 * - Plandaki onay (statik referans) korunur; yoksa plandaki sunuluş + onay süresi yazılır
 */
export function workPlanPersistDates(input: {
  startPlanned: string | null;
  startRealized: string | null;
  deliveryDays: number | null;
  deliveryRealized: string | null;
  approvalDays: number | null;
  approvalRealized: string | null;
  previousApprovalPlanned?: string | null;
}): {
  start_on: string | null;
  start_actual_on: string | null;
  delivery_days: number | null;
  submitted_on: string | null;
  submitted_actual_on: string | null;
  approval_days: number | null;
  approved_on: string | null;
  approved_actual_on: string | null;
  status: "pending" | "in_progress" | "completed";
} {
  const startPlanned = dayOnly(input.startPlanned);
  const startRealized = dayOnly(input.startRealized);
  const deliveryDays = input.deliveryDays;
  const deliveryRealized = dayOnly(input.deliveryRealized);
  const approvalDays = input.approvalDays;
  const approvalRealized = dayOnly(input.approvalRealized);

  const submittedOn =
    startRealized != null && deliveryDays != null
      ? addDays(startRealized, deliveryDays)
      : startPlanned != null && deliveryDays != null
        ? addDays(startPlanned, deliveryDays)
        : null;

  const previousApproval = dayOnly(input.previousApprovalPlanned || null);
  const approvedOn =
    previousApproval ||
    (submittedOn != null && approvalDays != null ? addDays(submittedOn, approvalDays) : null);

  let status: "pending" | "in_progress" | "completed" = "pending";
  if (approvalRealized) status = "completed";
  else if (startRealized || deliveryRealized) status = "in_progress";

  return {
    start_on: startPlanned,
    start_actual_on: startRealized,
    delivery_days: deliveryDays,
    submitted_on: submittedOn,
    submitted_actual_on: deliveryRealized,
    approval_days: approvalDays,
    approved_on: approvedOn,
    approved_actual_on: approvalRealized,
    status,
  };
}

/**
 * Where this work-programme line sits relative to today's Istanbul date.
 * Uses calculated approval when delivery is realized; otherwise planned milestones.
 */
export function workPlanScheduleInsight(
  item: WorkPlanItem,
  today = todayIstanbul()
): ScheduleInsight {
  if (String(item.status || "").toLowerCase() === "cancelled") {
    return { stance: "unknown", days: null, milestone: "none", expectedOn: null, actualOn: null };
  }

  const d = workPlanDerivedDates(item);

  if (d.approvalDone || String(item.status || "").toLowerCase() === "completed") {
    const expected = d.approvalCalculated || d.approvalPlanned;
    const actual = d.approvalRealized || today;
    if (!expected) {
      return { stance: "done", days: 0, milestone: "done", expectedOn: null, actualOn: actual };
    }
    const delta = diffDays(actual, expected);
    return {
      stance: delta >= 0 ? "ahead" : "behind",
      days: delta,
      milestone: "done",
      expectedOn: expected,
      actualOn: actual,
    };
  }

  if (!d.startDone && d.startPlanned) {
    const days = diffDays(today, d.startPlanned);
    return {
      stance: days < 0 ? "behind" : days === 0 ? "on_track" : "ahead",
      days,
      milestone: "start",
      expectedOn: d.startPlanned,
      actualOn: null,
    };
  }

  if (!d.deliveryDone) {
    const expected = d.deliveryRecalculated || d.deliveryPlanned;
    if (expected) {
      const days = diffDays(today, expected);
      return {
        stance: days < 0 ? "behind" : days === 0 ? "on_track" : "ahead",
        days,
        milestone: "submit",
        expectedOn: expected,
        actualOn: null,
      };
    }
  }

  if (!d.approvalDone) {
    const expected = d.approvalCalculated || d.approvalPlanned;
    if (expected) {
      const days = diffDays(today, expected);
      return {
        stance: days < 0 ? "behind" : days === 0 ? "on_track" : "ahead",
        days,
        milestone: "approve",
        expectedOn: expected,
        actualOn: null,
      };
    }
  }

  return { stance: "unknown", days: null, milestone: "none", expectedOn: null, actualOn: null };
}
