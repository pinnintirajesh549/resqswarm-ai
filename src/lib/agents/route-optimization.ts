import { planRiskAwareRoute, type PlannedRouteResult } from "@/lib/logistics/routing";
import type { Incident } from "@/types/incident";
import type { Warehouse } from "@/types/inventory";
import type { Vehicle } from "@/types/mission";

export interface RouteAgentCandidate {
  incidentId: string;
  incidentCode: string;
  warehouseId: string;
  warehouseCode: string;
  vehicleId: string | null;
  route: PlannedRouteResult;
}

export interface RouteAgentInput {
  incidents: Incident[];
  warehouses: Warehouse[];
  vehicles: Vehicle[];
  pairs: Array<{ incident: Incident; warehouse: Warehouse; vehicle: Vehicle | null }>;
}

export interface RouteAgentOutput {
  routes: RouteAgentCandidate[];
  avgRouteRisk: number;
  bypassedFloodNodesCount: number;
  disclaimer: string;
}

export async function runRouteOptimizationAgent(
  input: RouteAgentInput
): Promise<RouteAgentOutput> {
  const routes: RouteAgentCandidate[] = input.pairs.map((pair) => {
    const planned = planRiskAwareRoute({
      originLat: pair.warehouse.latitude,
      originLng: pair.warehouse.longitude,
      originName: pair.warehouse.name,
      destLat: pair.incident.latitude,
      destLng: pair.incident.longitude,
      destName: pair.incident.location,
      activeIncidents: input.incidents,
      vehicle: pair.vehicle,
    });
    return {
      incidentId: pair.incident.id,
      incidentCode: pair.incident.code,
      warehouseId: pair.warehouse.id,
      warehouseCode: pair.warehouse.code,
      vehicleId: pair.vehicle?.id ?? null,
      route: planned,
    };
  });

  const avgRouteRisk =
    routes.length > 0
      ? Number(
          (
            routes.reduce((s, r) => s + r.route.routeRiskScore, 0) /
            routes.length
          ).toFixed(2)
        )
      : 0;

  const bypassedSet = new Set<string>();
  for (const r of routes) {
    for (const n of r.route.avoidedFloodNodes) bypassedSet.add(n);
  }

  return {
    routes,
    avgRouteRisk,
    bypassedFloodNodesCount: bypassedSet.size,
    disclaimer:
      "Routes are computed over a simulated Vijayawada corridor graph for demonstration and do not verify real-world road safety.",
  };
}
