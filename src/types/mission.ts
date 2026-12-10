import type { SeverityLevel, SupplyMap } from "./incident";

export type VehicleType =
  | "Heavy Relief Truck"
  | "Amphibious Rescue Vehicle"
  | "Medical Rapid Van"
  | "Utility Cargo 4x4"
  | "Water Tanker";

export type VehicleStatus =
  | "Available"
  | "Assigned"
  | "In Transit"
  | "Maintenance";

export interface Vehicle {
  id: string;
  code: string;
  name: string;
  vehicle_type: VehicleType;
  warehouse_id: string | null;
  capacity_units: number;
  latitude: number;
  longitude: number;
  status: VehicleStatus;
  fuel_level: number;
  is_simulated: boolean;
  updated_at: string;
}

export type MissionStatus =
  | "Pending"
  | "Planning"
  | "Assigned"
  | "Dispatched"
  | "In Transit"
  | "Delivered"
  | "Failed"
  | "Cancelled";

export interface RouteWaypoint {
  node_id: string;
  name: string;
  lat: number;
  lng: number;
  segment_risk: number;
}

export interface Mission {
  id: string;
  code: string;
  incident_id: string;
  warehouse_id: string;
  vehicle_id: string | null;
  destination_name: string;
  destination_lat: number;
  destination_lng: number;
  supplies: SupplyMap;
  route: RouteWaypoint[];
  route_risk_score: number;
  eta_minutes: number;
  distance_km: number;
  priority: SeverityLevel;
  status: MissionStatus;
  progress_percentage: number;
  ai_rationale?: string;
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
}
