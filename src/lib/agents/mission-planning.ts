import { enrichInventory, selectOptimalWarehouseAndSupplies } from "@/lib/logistics/allocation";
import type { Incident, SupplyMap } from "@/types/incident";
import type { InventoryItem, Warehouse } from "@/types/inventory";
import type { Mission, Vehicle } from "@/types/mission";
import type { PrioritizedIncident } from "./disaster-assessment";

export interface PlannedMissionProposal {
  incidentId: string;
  incidentCode: string;
  warehouseId: string;
  warehouseCode: string;
  vehicleId: string | null;
  vehicleCode: string | null;
  supplies: SupplyMap;
  priority: Incident["severity"];
  rationale: string;
}

export interface MissionPlanningInput {
  prioritized: PrioritizedIncident[];
  incidents: Incident[];
  warehouses: Warehouse[];
  inventory: InventoryItem[];
  vehicles: Vehicle[];
  existingMissions: Mission[];
}

export interface MissionPlanningOutput {
  proposals: PlannedMissionProposal[];
  duplicateConflictsAvoided: number;
}

export async function runMissionPlanningAgent(
  input: MissionPlanningInput
): Promise<MissionPlanningOutput> {
  const enriched = enrichInventory(input.inventory, input.warehouses);
  // Clone available vehicles pool so we don't assign the same vehicle twice
  const simulatedVehicles = input.vehicles.map((v) => ({ ...v }));
  const proposals: PlannedMissionProposal[] = [];
  let duplicateConflictsAvoided = 0;

  for (const p of input.prioritized) {
    const incident = input.incidents.find((i) => i.id === p.incidentId);
    if (!incident || incident.status === "Resolved") continue;

    // Avoid creating duplicate active missions for an incident that already has 2+ open missions
    const openForIncident = input.existingMissions.filter(
      (m) =>
        m.incident_id === incident.id &&
        ["Pending", "Planning", "Assigned", "Dispatched", "In Transit"].includes(m.status)
    );
    if (openForIncident.length >= 2) {
      duplicateConflictsAvoided += 1;
      continue;
    }

    const selection = selectOptimalWarehouseAndSupplies({
      incident,
      warehouses: input.warehouses,
      inventory: enriched,
      vehicles: simulatedVehicles,
    });

    if (!selection.warehouse || selection.totalUnits <= 0) continue;

    if (selection.vehicle) {
      const used = simulatedVehicles.find((v) => v.id === selection.vehicle!.id);
      if (used) used.status = "Assigned";
    }

    // Reserve from local planning snapshot to prevent over-committing in same wave
    for (const [supplyKey, qty] of Object.entries(selection.allocatedSupplies)) {
      const inv = enriched.find(
        (i) => i.warehouse_id === selection.warehouse!.id && i.supply_type === supplyKey
      );
      if (inv && qty) {
        inv.available_quantity = Math.max(0, inv.available_quantity - qty);
      }
    }

    proposals.push({
      incidentId: incident.id,
      incidentCode: incident.code,
      warehouseId: selection.warehouse.id,
      warehouseCode: selection.warehouse.code,
      vehicleId: selection.vehicle?.id ?? null,
      vehicleCode: selection.vehicle?.code ?? null,
      supplies: selection.allocatedSupplies,
      priority: incident.severity,
      rationale: `Matched ${selection.warehouse.code} (${selection.totalUnits} units)${
        selection.vehicle ? ` via ${selection.vehicle.code}` : " (awaiting fleet slot)"
      } for ${incident.code}.`,
    });

    if (proposals.length >= 3) break;
  }

  return {
    proposals,
    duplicateConflictsAvoided,
  };
}
