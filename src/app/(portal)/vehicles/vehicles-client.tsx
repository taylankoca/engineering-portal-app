"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { MonthCalendar, type MonthCalendarItem } from "@/components/calendar/month-calendar";
import { toast } from "sonner";
import { useI18n } from "@/i18n/context";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { portalApi } from "@/lib/portal-client";
import { formatDate } from "@/lib/utils";
import type { FleetVehicle, VehicleReservation } from "@/types";

const statusVariant: Record<string, "warning" | "success" | "secondary" | "destructive"> = {
  upcoming: "warning",
  ongoing: "success",
  completed: "secondary",
  cancelled: "destructive",
};

const statusColor: Record<string, string> = {
  upcoming: "#f59e0b",
  ongoing: "#16a34a",
  completed: "#6c757d",
  cancelled: "#dc3545",
};

export function VehiclesClient({
  vehicles,
  reservations: initialReservations,
  calendarEvents,
}: {
  vehicles: FleetVehicle[];
  reservations: VehicleReservation[];
  calendarEvents: VehicleReservation[];
}) {
  const { t } = useI18n();
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [reason, setReason] = useState("");
  const [vehicleId, setVehicleId] = useState(String(vehicles[0]?.id || ""));
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [saving, setSaving] = useState(false);

  const statusLabel = useMemo(
    () => ({
      upcoming: t("vehicles", "statusUpcoming"),
      ongoing: t("vehicles", "statusOngoing"),
      completed: t("vehicles", "statusCompleted"),
      cancelled: t("vehicles", "statusCancelled"),
    }),
    [t]
  );

  const reservationTitle = (row: VehicleReservation) => {
    const vehicle = row.vehicle?.plate || row.vehicle?.title || t("vehicles", "vehicleFallback");
    const person = row.user ? `${row.user.first_name || ""} ${row.user.last_name || ""}`.trim() : "";
    return person ? `${vehicle} — ${person}` : vehicle;
  };

  const calendarItems: MonthCalendarItem[] = calendarEvents.map((row) => ({
    id: row.id,
    title: reservationTitle(row),
    start: row.start_at,
    end: row.end_at,
    color: statusColor[row.status] || "#6c757d",
  }));

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleId || !startAt || !endAt) return;
    setSaving(true);
    try {
      await portalApi.createReservation({
        vehicle_id: Number(vehicleId),
        start_at: startAt,
        end_at: endAt,
        dropoff_location: dropoff || null,
      });
      toast.success(t("vehicles", "created"));
      setCreateOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("vehicles", "createFailed"));
    } finally {
      setSaving(false);
    }
  };

  const cancel = async () => {
    if (!cancelId) return;
    try {
      await portalApi.cancelReservation(cancelId, reason);
      toast.success(t("vehicles", "cancelled"));
      setCancelId(null);
      setReason("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("vehicles", "cancelFailed"));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title={t("vehicles", "title")} subtitle={t("vehicles", "subtitle")}>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-1 h-4 w-4" />
          {t("vehicles", "newReservation")}
        </Button>
      </PageHeader>

      <Tabs defaultValue="fleet">
        <TabsList>
          <TabsTrigger value="fleet">{t("vehicles", "tabVehicles")}</TabsTrigger>
          <TabsTrigger value="bookings">{t("vehicles", "tabReservations")}</TabsTrigger>
          <TabsTrigger value="calendar">{t("vehicles", "tabCalendar")}</TabsTrigger>
        </TabsList>

        <TabsContent value="fleet" className="mt-4">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colVehicle")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colPlate")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colLastDropoff")}</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{v.title || t("common", "none")}</td>
                    <td className="px-4 py-3">{v.plate || t("common", "none")}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {v.last_dropoff_location || t("common", "none")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vehicles.length === 0 && (
              <p className="p-8 text-center text-muted-foreground">{t("vehicles", "noVehicles")}</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colVehicle")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colUser")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colStart")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colEnd")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colStatus")}</th>
                  <th className="px-4 py-3 text-left">{t("vehicles", "colDropoff")}</th>
                  <th className="px-4 py-3 text-right">{t("common", "actions")}</th>
                </tr>
              </thead>
              <tbody>
                {initialReservations.map((r) => (
                  <tr key={r.id} className="border-b">
                    <td className="px-4 py-3">
                      {r.vehicle?.title || t("common", "none")}
                      <div className="text-xs text-muted-foreground">{r.vehicle?.plate}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.user
                        ? `${r.user.first_name || ""} ${r.user.last_name || ""}`.trim()
                        : t("common", "none")}
                    </td>
                    <td className="px-4 py-3">
                      {r.start_at ? formatDate(r.start_at) : t("common", "none")}
                    </td>
                    <td className="px-4 py-3">
                      {r.end_at ? formatDate(r.end_at) : t("common", "none")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[r.status] || "secondary"}>
                        {statusLabel[r.status as keyof typeof statusLabel] || r.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {r.dropoff_location || t("common", "none")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {r.status !== "cancelled" && r.status !== "completed" && (
                        <Button size="sm" variant="outline" onClick={() => setCancelId(r.id)}>
                          {t("common", "cancel")}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {initialReservations.length === 0 && (
              <p className="p-8 text-center text-muted-foreground">{t("vehicles", "noReservations")}</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="calendar" className="mt-4">
          <MonthCalendar items={calendarItems} />
        </TabsContent>
      </Tabs>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("vehicles", "newReservation")}</DialogTitle>
          </DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div className="space-y-2">
              <Label>{t("fields", "vehicle")}</Label>
              <Select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} required>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.plate})
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "start")}</Label>
              <Input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "end")}</Label>
              <Input type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{t("fields", "dropoff")}</Label>
              <Input value={dropoff} onChange={(e) => setDropoff(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                {t("common", "discard")}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? t("common", "saving") : t("common", "create")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(cancelId)} onOpenChange={(open) => !open && setCancelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("vehicles", "cancelTitle")}</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder={t("vehicles", "cancelReason")}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelId(null)}>
              {t("common", "discard")}
            </Button>
            <Button variant="destructive" onClick={cancel}>
              {t("vehicles", "cancelAction")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
