import type { Incident, SupplyType } from "./incident";
import type { InventoryWithAvailable, ShortageAlert, Warehouse } from "./inventory";
import type { Mission, Vehicle } from "./mission";
import type { AgentLog, AgentMetadata, AgentRunRecord } from "./agent";

export type ShelterStatus = "Open" | "Near Capacity" | "Full" | "Standby";

export interface Shelter {
  id: string;
  code: string;
  name: string;
  location: string;
  latitude: number;
  longitude: number;
  capacity: number;
  current_occupancy: number;
  status: ShelterStatus;
  is_simulated: boolean;
  created_at: string;
}

export interface OperationalEvent {
  id: string;
  event_type: string;
  severity: "info" | "warning" | "critical" | "success";
  source: string;
  title: string;
  description: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SimulationState {
  running: boolean;
  speedMultiplier: 1 | 2 | 4;
  tickCount: number;
  lastTickAt: string | null;
  scenarioActive: boolean;
}

export interface SystemSettings {
  aiMode: "auto" | "deterministic";
  simulationSpeed: 1 | 2 | 4;
  criticalAlertsEnabled: boolean;
  shortageThresholdPct: number;
  operationalRegion: string;
  demoMode: boolean;
}

export interface DashboardKPIs {
  activeDisasters: number;
  criticalDisasters: number;
  peopleAffected: number;
  activeMissions: number;
  deliveriesCompleted: number;
  availableSupplies: number;
  activeAgents: number;
  peopleServedEstimated: number;
  fulfillmentRatePct: number;
}

export interface DashboardSnapshot {
  kpis: DashboardKPIs;
  incidents: Incident[];
  warehouses: Warehouse[];
  inventory: InventoryWithAvailable[];
  shortages: ShortageAlert[];
  shelters: Shelter[];
  vehicles: Vehicle[];
  missions: Mission[];
  agents: AgentMetadata[];
  agentLogs: AgentLog[];
  events: OperationalEvent[];
  simulation: SimulationState;
  settings: SystemSettings;
  persistenceMode: "supabase" | "demo-memory";
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
}

export interface AnalyticsSummary {
  deliveriesOverTime: Array<{ label: string; delivered: number; dispatched: number; efficiency: number }>;
  severityDistribution: Array<{ severity: string; count: number; population: number }>;
  supplyDemandVsFulfillment: Array<{ supplyType: SupplyType; demanded: number; available: number; delivered: number }>;
  missionStatusBreakdown: Array<{ status: string; count: number }>;
  warehouseUtilization: Array<{ code: string; name: string; usedUnits: number; capacity: number; utilizationPct: number }>;
  agentPerformance: Array<{ agentName: string; avgDurationMs: number; successRate: number; tasks: number }>;
  impactMetrics: {
    peopleServed: number;
    suppliesDeliveredUnits: number;
    missionsCompleted: number;
    deliveryEfficiencyPct: number;
    remainingShortagesCount: number;
  };
  recentRuns: AgentRunRecord[];
}
