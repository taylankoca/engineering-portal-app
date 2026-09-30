import { redirect } from "next/navigation";
import { getAuthToken } from "@/lib/auth";
import { dataService } from "@/lib/data-service";
import { VehiclesClient } from "./vehicles-client";

export default async function VehiclesPage() {
  const token = await getAuthToken();
  const canViewVehicles = await dataService.canViewVehicles(token);
  if (!canViewVehicles) redirect("/dashboard");
  const [vehicles, reservations, calendar] = await Promise.all([
    dataService.getVehicles(token),
    dataService.getReservations(token),
    dataService.getVehicleCalendar(token),
  ]);
  return (
    <VehiclesClient
      vehicles={vehicles}
      reservations={reservations}
      calendarEvents={calendar.events}
    />
  );
}
