import type { Mission, Vehicle } from "@/types/mission";

export interface DeliveryTrackingOutput {
  inTransitCount: number;
  dispatchedCount: number;
  deliveredCount: number;
  activeVehiclesCount: number;
  avgProgressPct: number;
  summary: string;
}

export async function runDeliveryTrackingAgent(params: {
  missions: Mission[];
  vehicles: Vehicle[];
}): Promise<DeliveryTrackingOutput> {
  const inTransit = params.missions.filter((m) => m.status === "In Transit");
  const dispatched = params.missions.filter((m) => m.status === "Dispatched");
  const delivered = params.missions.filter((m) => m.status === "Delivered");
  const activeVehiclesCount = params.vehicles.filter(
    (v) => v.status === "In Transit" || v.status === "Assigned"
  ).length;

  const activeFleet = [...inTransit, ...dispatched];
  const avgProgressPct =
    activeFleet.length > 0
      ? Math.round(
          activeFleet.reduce((s, m) => s + m.progress_percentage, 0) /
            activeFleet.length
        )
      : delivered.length > 0
      ? 100
      : 0;

  return {
    inTransitCount: inTransit.length,
    dispatchedCount: dispatched.length,
    deliveredCount: delivered.length,
    activeVehiclesCount,
    avgProgressPct,
    summary: `Tracking ${inTransit.length} In Transit and ${dispatched.length} Dispatched missions (${delivered.length} delivered, avg progress ${avgProgressPct}%).`,
  };
}
