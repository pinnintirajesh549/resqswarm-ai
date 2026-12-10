export type DisasterType =
  | "Flood"
  | "Cyclone"
  | "Earthquake"
  | "Wildfire"
  | "Landslide"
  | "Industrial accident";

export type SeverityLevel = "Critical" | "High" | "Medium" | "Low";

export type IncidentStatus =
  | "Active"
  | "Monitoring"
  | "Responding"
  | "Contained"
  | "Resolved";

export type SupplyType =
  | "Drinking water"
  | "Food kits"
  | "Medical kits"
  | "Blankets"
  | "Rescue equipment"
  | "Emergency shelter kits";

export type SupplyMap = Partial<Record<SupplyType, number>>;

export interface WeatherContext {
  rainfall_mm_hr: number;
  wind_kmh: number;
  water_level_m?: number;
  slope_saturation?: number;
  pressure_hpa?: number;
  air_quality_index?: number;
  advisory?: string;
}

export interface Incident {
  id: string;
  code: string;
  name: string;
  disaster_type: DisasterType;
  location: string;
  latitude: number;
  longitude: number;
  severity: SeverityLevel;
  population_affected: number;
  required_supplies: SupplyMap;
  status: IncidentStatus;
  weather_context: WeatherContext;
  risk_score?: number;
  vulnerable_groups?: string[];
  is_simulated: boolean;
  created_at: string;
  updated_at: string;
}
