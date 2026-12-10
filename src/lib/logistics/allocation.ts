import type { Incident, SupplyMap, SupplyType } from "@/types/incident";
import type { InventoryItem, InventoryWithAvailable, ShortageAlert, Warehouse } from "@/types/inventory";
import type { Vehicle } from "@/types/mission";
import { haversineDistanceKm } from "@/lib/utils/geo";

export const ALL_SUPPLY_TYPES: SupplyType[] = [
  "Drinking water",
  "Food kits",
  "Medical kits",
  "Blankets",
  "Rescue equipment",
  "Emergency shelter kits",
];

export function enrichInventory(
  items: InventoryItem[],
  warehouses: Warehouse[]
): InventoryWithAvailable[] {
  const whMap = new Map(warehouses.map((w) => [w.id, w]));
  return items.map((item) => {
    const wh = whMap.get(item.warehouse_id);
    return {
      ...item,
      available_quantity: Math.max(0, item.quantity - item.reserved_quantity),
      warehouse_name: wh?.name ?? "Unknown Warehouse",
      warehouse_code: wh?.code ?? "WH-??",
    };
  });
}

export function computeShortageAlerts(
  incidents: Incident[],
  inventory: InventoryWithAvailable[]
): ShortageAlert[] {
  const demandByType = new Map<SupplyType, number>();
  const availableByType = new Map<SupplyType, number>();

  for (const supply of ALL_SUPPLY_TYPES) {
    demandByType.set(supply, 0);
    availableByType.set(supply, 0);
  }

  for (const inc of incidents) {
    if (inc.status === "Resolved") continue;
    for (const [k, v] of Object.entries(inc.required_supplies)) {
      const supply = k as SupplyType;
      demandByType.set(supply, (demandByType.get(supply) ?? 0) + (v ?? 0));
    }
  }

  for (const item of inventory) {
    availableByType.set(
      item.supply_type,
      (availableByType.get(item.supply_type) ?? 0) + item.available_quantity
    );
  }

  const alerts: ShortageAlert[] = [];
  for (const supply of ALL_SUPPLY_TYPES) {
    const required = demandByType.get(supply) ?? 0;
    const available = availableByType.get(supply) ?? 0;
    // Flag shortage if demand exceeds available OR available is below safety buffer (25% of demand)
    const bufferTarget = Math.round(required * 1.15);
    if (required > 0 && available < bufferTarget) {
      const deficit = Math.max(0, required - available);
      const ratio = available / required;
      alerts.push({
        supply_type: supply,
        total_required: required,
        total_available: available,
        deficit: deficit > 0 ? deficit : bufferTarget - available,
        severity: ratio < 0.6 ? "Critical" : ratio < 0.9 ? "High" : "Medium",
      });
    }
  }

  return alerts.sort((a, b) => b.deficit - a.deficit);
}

export function selectOptimalWarehouseAndSupplies(params: {
  incident: Incident;
  warehouses: Warehouse[];
  inventory: InventoryWithAvailable[];
  vehicles: Vehicle[];
}): {
  warehouse: Warehouse | null;
  vehicle: Vehicle | null;
  allocatedSupplies: SupplyMap;
  totalUnits: number;
} {
  const operationalWarehouses = params.warehouses.filter(
    (w) => w.status !== "Offline"
  );
  if (operationalWarehouses.length === 0) {
    return { warehouse: null, vehicle: null, allocatedSupplies: {}, totalUnits: 0 };
  }

  // Score warehouses by proximity + stock match + available vehicle
  let bestScore = -Infinity;
  let bestWarehouse: Warehouse | null = null;
  let bestVehicle: Vehicle | null = null;
  let bestSupplies: SupplyMap = {};
  let bestTotalUnits = 0;

  for (const wh of operationalWarehouses) {
    const dist = haversineDistanceKm(
      wh.latitude,
      wh.longitude,
      params.incident.latitude,
      params.incident.longitude
    );

    const whInventory = params.inventory.filter((i) => i.warehouse_id === wh.id);
    const availableVehicles = params.vehicles.filter(
      (v) => v.status === "Available" && v.warehouse_id === wh.id
    );
    const fallbackVehicles = params.vehicles.filter((v) => v.status === "Available");
    const candidateVehicles =
      availableVehicles.length > 0 ? availableVehicles : fallbackVehicles;

    const chosenVehicle =
      candidateVehicles.find((v) =>
        params.incident.disaster_type === "Flood"
          ? v.vehicle_type === "Amphibious Rescue Vehicle"
          : false
      ) ??
      candidateVehicles[0] ??
      null;

    const maxCapacity = chosenVehicle ? chosenVehicle.capacity_units : 800;
    const candidateSupplies: SupplyMap = {};
    let totalUnits = 0;

    for (const [k, rawReq] of Object.entries(params.incident.required_supplies)) {
      const supplyType = k as SupplyType;
      const req = rawReq ?? 0;
      if (req <= 0) continue;
      const invItem = whInventory.find((i) => i.supply_type === supplyType);
      const avail = invItem?.available_quantity ?? 0;
      if (avail <= 0) continue;

      const remainingCap = maxCapacity - totalUnits;
      if (remainingCap <= 0) break;

      // Target dispatching up to 45% of incident requirement per mission batch
      const targetBatch = Math.max(10, Math.min(req, Math.ceil(req * 0.45)));
      const take = Math.min(avail, targetBatch, remainingCap);
      if (take > 0) {
        candidateSupplies[supplyType] = take;
        totalUnits += take;
      }
    }

    const vehicleBonus = chosenVehicle ? 250 : -500;
    const score = totalUnits * 2 - dist * 18 + vehicleBonus;
    if (score > bestScore && totalUnits > 0) {
      bestScore = score;
      bestWarehouse = wh;
      bestVehicle = chosenVehicle;
      bestSupplies = candidateSupplies;
      bestTotalUnits = totalUnits;
    }
  }

  return {
    warehouse: bestWarehouse,
    vehicle: bestVehicle,
    allocatedSupplies: bestSupplies,
    totalUnits: bestTotalUnits,
  };
}
