import { computeShortageAlerts, enrichInventory } from "@/lib/logistics/allocation";
import type { Incident } from "@/types/incident";
import type { InventoryItem, ShortageAlert, Warehouse } from "@/types/inventory";

export interface InventoryAgentInput {
  incidents: Incident[];
  warehouses: Warehouse[];
  inventory: InventoryItem[];
}

export interface InventoryAgentOutput {
  totalAvailableUnits: number;
  totalReservedUnits: number;
  shortages: ShortageAlert[];
  healthyWarehouses: number;
  recommendation: string;
}

export async function runInventoryManagementAgent(
  input: InventoryAgentInput
): Promise<InventoryAgentOutput> {
  const enriched = enrichInventory(input.inventory, input.warehouses);
  const shortages = computeShortageAlerts(input.incidents, enriched);
  const totalAvailableUnits = enriched.reduce(
    (s, i) => s + i.available_quantity,
    0
  );
  const totalReservedUnits = enriched.reduce(
    (s, i) => s + i.reserved_quantity,
    0
  );
  const healthyWarehouses = input.warehouses.filter(
    (w) => w.status === "Operational"
  ).length;

  const recommendation =
    shortages.length > 0
      ? `Detected ${shortages.length} simulated supply buffer deficits (${shortages
          .slice(0, 3)
          .map((s) => `${s.supply_type}: -${s.deficit}`)
          .join(", ")}). Prioritize staging from WH-VJA-01 and WH-VJA-02.`
      : `All 6 essential supply categories meet simulated demand buffers (${totalAvailableUnits.toLocaleString()} units available).`;

  return {
    totalAvailableUnits,
    totalReservedUnits,
    shortages,
    healthyWarehouses,
    recommendation,
  };
}
