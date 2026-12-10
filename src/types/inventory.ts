import type { SupplyType } from "./incident";

export type WarehouseStatus = "Operational" | "Limited" | "Offline";

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  capacity: number;
  status: WarehouseStatus;
  is_simulated: boolean;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  warehouse_id: string;
  supply_type: SupplyType;
  quantity: number;
  reserved_quantity: number;
  unit: string;
  expiration_date: string | null;
  is_simulated: boolean;
  updated_at: string;
}

export interface InventoryWithAvailable extends InventoryItem {
  available_quantity: number;
  warehouse_name?: string;
  warehouse_code?: string;
}

export interface ShortageAlert {
  supply_type: SupplyType;
  total_required: number;
  total_available: number;
  deficit: number;
  severity: "Critical" | "High" | "Medium";
}
