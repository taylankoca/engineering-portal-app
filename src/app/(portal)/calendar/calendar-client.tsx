"use client";

import { PageHeader } from "@/components/shared/page-header";
import { MonthCalendar } from "@/components/calendar/month-calendar";
import { useI18n } from "@/i18n/context";
import { localizedLayerTitle } from "@/lib/form-labels";
import type { CalendarEvent, CalendarLayer } from "@/types";

export function CalendarClient({
  initialLayers,
  initialEvents,
}: {
  initialLayers: CalendarLayer[];
  initialEvents: CalendarEvent[];
}) {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <PageHeader title={t("calendar", "title")} subtitle={t("calendar", "subtitle")} />
      <MonthCalendar
        layers={initialLayers.map((layer) => ({
          ...layer,
          title: localizedLayerTitle(layer.slug, layer.title, t),
        }))}
        items={initialEvents.map((event) => ({
          id: event.id,
          title: event.title,
          start: event.start,
          end: event.end,
          color: event.color,
          layerId: event.layer_id,
          allDay: event.all_day,
          description: event.description || null,
          link: event.link || null,
        }))}
      />
    </div>
  );
}
