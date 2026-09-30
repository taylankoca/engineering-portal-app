"use client";

import { useState } from "react";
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

const statusLabel: Record<string, string> = {
  upcoming: "Yaklaşan",
  ongoing: "Devam Ediyor",
  completed: "Tamamlandı",
  cancelled: "İptal Edildi",
};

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

function reservationTitle(row: VehicleReservation) {
  const vehicle = row.vehicle?.plate || row.vehicle?.title || "Araç";
  const person = row.user ? `${row.user.first_name || ""} ${row.user.last_name || ""}`.trim() : "";
  return person ? `${vehicle} — ${person}` : vehicle;
}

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
      toast.success("Rezervasyon oluşturuldu");
      setCreateOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Oluşturulamadı");
    } finally {
      setSaving(false);
    }
  };

  const cancel = async () => {
    if (!cancelId) return;
    try {
      await portalApi.cancelReservation(cancelId, reason);
      toast.success("Rezervasyon iptal edildi");
      setCancelId(null);
      setReason("");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "İptal edilemedi");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Araç Rezervasyon" subtitle="Filo, rezervasyon ve takvim">
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-1 h-4 w-4" />
          Yeni Rezervasyon
        </Button>
      </PageHeader>

      <Tabs defaultValue="fleet">
        <TabsList>
          <TabsTrigger value="fleet">Araçlar</TabsTrigger>
          <TabsTrigger value="bookings">Rezervasyonlar</TabsTrigger>
          <TabsTrigger value="calendar">Takvim Görünümü</TabsTrigger>
        </TabsList>

        <TabsContent value="fleet" className="mt-4">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Araç</th>
                  <th className="px-4 py-3 text-left">Plaka</th>
                  <th className="px-4 py-3 text-left">Son bırakılan yer</th>
                </tr>
              </thead>
              <tbody>
                {vehicles.map((v) => (
                  <tr key={v.id} className="border-b">
                    <td className="px-4 py-3 font-medium">{v.title || "—"}</td>
                    <td className="px-4 py-3">{v.plate || "—"}</td>
                    <td className="px-4 py-3 text-muted-foreground">{v.last_dropoff_location || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {vehicles.length === 0 && (
              <p className="p-8 text-center text-muted-foreground">Kayıtlı araç yok.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="bookings" className="mt-4">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left">Araç</th>
                  <th className="px-4 py-3 text-left">Kullanıcı</th>
                  <th className="px-4 py-3 text-left">Başlangıç</th>
                  <th className="px-4 py-3 text-left">Bitiş</th>
                  <th className="px-4 py-3 text-left">Durum</th>
                  <th className="px-4 py-3 text-left">Bırakılan yer</th>
                  <th className="px-4 py-3 text-right">İşlem</th>
                </tr>
              </thead>
              <tbody>
                {initialReservations.map((r) => (
                  <tr key={r.id} className="border-b">
                    <td className="px-4 py-3">
                      {r.vehicle?.title || "—"}
                      <div className="text-xs text-muted-foreground">{r.vehicle?.plate}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.user ? `${r.user.first_name || ""} ${r.user.last_name || ""}`.trim() : "—"}
                    </td>
                    <td className="px-4 py-3">{r.start_at ? formatDate(r.start_at) : "—"}</td>
                    <td className="px-4 py-3">{r.end_at ? formatDate(r.end_at) : "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[r.status] || "secondary"}>
                        {statusLabel[r.status] || r.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.dropoff_location || "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {r.status !== "cancelled" && r.status !== "completed" && (
                        <Button size="sm" variant="outline" onClick={() => setCancelId(r.id)}>
                          İptal
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {initialReservations.length === 0 && (
              <p className="p-8 text-center text-muted-foreground">Rezervasyon yok.</p>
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
            <DialogTitle>Yeni Rezervasyon</DialogTitle>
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
                Vazgeç
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Kaydediliyor..." : "Oluştur"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(cancelId)} onOpenChange={(open) => !open && setCancelId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rezervasyonu iptal et</DialogTitle>
          </DialogHeader>
          <Textarea
            placeholder="İptal sebebi"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelId(null)}>
              Vazgeç
            </Button>
            <Button variant="destructive" onClick={cancel}>
              İptal et
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
