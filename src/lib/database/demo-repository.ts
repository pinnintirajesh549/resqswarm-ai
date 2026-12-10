import { createInitialDemoData, type DemoStoreData } from "@/lib/simulation/demo-data";
import {
  ALL_SUPPLY_TYPES,
  computeShortageAlerts,
  enrichInventory,
} from "@/lib/logistics/allocation";
import { planRiskAwareRoute } from "@/lib/logistics/routing";
import type {
  AgentId,
  AgentLog,
  AgentMetadata,
  AgentRunRecord,
} from "@/types/agent";
import type { Incident, SupplyMap, SupplyType } from "@/types/incident";
import type { InventoryItem } from "@/types/inventory";
import type { Mission, MissionStatus } from "@/types/mission";
import type {
  AnalyticsSummary,
  DashboardKPIs,
  DashboardSnapshot,
  OperationalEvent,
  SystemSettings,
} from "@/types/system";

declare global {
  var __RESQSWARM_STORE__: DemoStoreData | undefined;
}

function getStore(): DemoStoreData {
  if (!globalThis.__RESQSWARM_STORE__) {
    globalThis.__RESQSWARM_STORE__ = createInitialDemoData();
  }
  return globalThis.__RESQSWARM_STORE__;
}

function nowIso(): string {
  return new Date().toISOString();
}

function nextId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function interpolateAlongRoute(
  mission: Mission,
  progressPct: number
): { lat: number; lng: number } {
  const pts = mission.route;
  if (!pts || pts.length === 0) {
    return { lat: mission.destination_lat, lng: mission.destination_lng };
  }
  if (pts.length === 1 || progressPct <= 0) {
    return { lat: pts[0].lat, lng: pts[0].lng };
  }
  if (progressPct >= 100) {
    const last = pts[pts.length - 1];
    return { lat: last.lat, lng: last.lng };
  }
  const scaled = (progressPct / 100) * (pts.length - 1);
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = pts[idx];
  const b = pts[Math.min(idx + 1, pts.length - 1)];
  return {
    lat: Number((a.lat + (b.lat - a.lat) * frac).toFixed(5)),
    lng: Number((a.lng + (b.lng - a.lng) * frac).toFixed(5)),
  };
}

export const demoRepository = {
  getRawStore(): DemoStoreData {
    return getStore();
  },

  resetAll(): DemoStoreData {
    globalThis.__RESQSWARM_STORE__ = createInitialDemoData();
    const store = globalThis.__RESQSWARM_STORE__;
    this.addEvent({
      event_type: "SYSTEM_RESET",
      severity: "info",
      source: "Command Center",
      title: "Demo Environment Reset",
      description: "Restored initial Vijayawada simulated disaster scenario, fleet, and warehouse inventories.",
    });
    return store;
  },

  getDashboardSnapshot(
    geminiConfigured: boolean,
    supabaseConfigured: boolean
  ): DashboardSnapshot {
    const store = getStore();
    const enrichedInv = enrichInventory(store.inventory, store.warehouses);
    const shortages = computeShortageAlerts(store.incidents, enrichedInv);

    const activeIncidents = store.incidents.filter((i) => i.status !== "Resolved");
    const criticalIncidents = activeIncidents.filter((i) => i.severity === "Critical");
    const peopleAffected = activeIncidents.reduce(
      (sum, i) => sum + i.population_affected,
      0
    );
    const activeMissions = store.missions.filter((m) =>
      ["Pending", "Planning", "Assigned", "Dispatched", "In Transit"].includes(m.status)
    );
    const deliveredMissions = store.missions.filter((m) => m.status === "Delivered");
    const availableSupplies = enrichedInv.reduce(
      (sum, i) => sum + i.available_quantity,
      0
    );
    const activeAgents = store.agents.filter((a) => a.status !== "Failed").length;

    const deliveredUnits = deliveredMissions.reduce((sum, m) => {
      return (
        sum +
        Object.values(m.supplies).reduce((s, val) => s + (val ?? 0), 0)
      );
    }, 0);

    const totalRequiredUnits = activeIncidents.reduce((sum, inc) => {
      return (
        sum +
        Object.values(inc.required_supplies).reduce((s, val) => s + (val ?? 0), 0)
      );
    }, 0);

    const fulfillmentRatePct =
      totalRequiredUnits > 0
        ? Math.min(100, Math.round((deliveredUnits / totalRequiredUnits) * 100))
        : 100;

    const kpis: DashboardKPIs = {
      activeDisasters: activeIncidents.length,
      criticalDisasters: criticalIncidents.length,
      peopleAffected,
      activeMissions: activeMissions.length,
      deliveriesCompleted: deliveredMissions.length,
      availableSupplies,
      activeAgents,
      peopleServedEstimated: deliveredUnits * 4,
      fulfillmentRatePct,
    };

    return {
      kpis,
      incidents: store.incidents,
      warehouses: store.warehouses,
      inventory: enrichedInv,
      shortages,
      shelters: store.shelters,
      vehicles: store.vehicles,
      missions: store.missions,
      agents: store.agents,
      agentLogs: store.agentLogs.slice(0, 40),
      events: store.events.slice(0, 30),
      simulation: store.simulation,
      settings: store.settings,
      persistenceMode: "demo-memory",
      geminiConfigured,
      supabaseConfigured,
    };
  },

  addEvent(input: Omit<OperationalEvent, "id" | "created_at" | "metadata"> & { metadata?: Record<string, unknown> }): OperationalEvent {
    const store = getStore();
    const evt: OperationalEvent = {
      id: nextId("evt"),
      event_type: input.event_type,
      severity: input.severity,
      source: input.source,
      title: input.title,
      description: input.description,
      metadata: input.metadata ?? {},
      created_at: nowIso(),
    };
    store.events.unshift(evt);
    if (store.events.length > 100) store.events.length = 100;
    return evt;
  },

  addAgentLog(input: Omit<AgentLog, "id" | "created_at">): AgentLog {
    const store = getStore();
    const log: AgentLog = {
      id: nextId("alog"),
      ...input,
      created_at: nowIso(),
    };
    store.agentLogs.unshift(log);
    if (store.agentLogs.length > 150) store.agentLogs.length = 150;
    return log;
  },

  recordAgentRun(run: Omit<AgentRunRecord, "id" | "created_at">): AgentRunRecord {
    const store = getStore();
    const rec: AgentRunRecord = {
      id: nextId("run"),
      ...run,
      created_at: nowIso(),
    };
    store.agentRuns.unshift(rec);
    if (store.agentRuns.length > 200) store.agentRuns.length = 200;

    const agent = store.agents.find((a) => a.id === run.agent_id);
    if (agent) {
      agent.status = run.status;
      agent.lastExecution = rec.created_at;
      agent.modelUsed = run.model_used;
      agent.latestOutput = run.output_summary;
      agent.taskCount += 1;
      if (run.status === "Completed") agent.successCount += 1;
      if (run.status === "Failed") agent.failureCount += 1;
      agent.successRate =
        agent.taskCount > 0
          ? Math.round((agent.successCount / agent.taskCount) * 100)
          : 100;
    }
    return rec;
  },

  updateAgentState(
    agentId: AgentId,
    patch: Partial<Pick<AgentMetadata, "status" | "currentTask" | "modelUsed" | "latestOutput">>
  ) {
    const store = getStore();
    const agent = store.agents.find((a) => a.id === agentId);
    if (agent) {
      Object.assign(agent, patch);
    }
  },

  listIncidents(): Incident[] {
    return getStore().incidents;
  },

  createIncident(
    input: Omit<Incident, "id" | "code" | "status" | "is_simulated" | "created_at" | "updated_at"> & {
      status?: Incident["status"];
    }
  ): Incident {
    const store = getStore();
    const num = 101 + store.incidents.length;
    const inc: Incident = {
      id: nextId("inc"),
      code: `INC-VJA-${num}`,
      name: input.name.includes("[Simulated]") ? input.name : `${input.name} [Simulated]`,
      disaster_type: input.disaster_type,
      location: input.location,
      latitude: input.latitude,
      longitude: input.longitude,
      severity: input.severity,
      population_affected: input.population_affected,
      required_supplies:
        Object.keys(input.required_supplies).length > 0
          ? input.required_supplies
          : {
              "Drinking water": Math.max(200, Math.round(input.population_affected * 0.2)),
              "Food kits": Math.max(120, Math.round(input.population_affected * 0.12)),
              "Medical kits": Math.max(40, Math.round(input.population_affected * 0.03)),
              Blankets: Math.max(80, Math.round(input.population_affected * 0.08)),
            },
      status: input.status ?? "Active",
      weather_context: input.weather_context,
      risk_score: input.severity === "Critical" ? 92 : input.severity === "High" ? 76 : input.severity === "Medium" ? 54 : 30,
      is_simulated: true,
      created_at: nowIso(),
      updated_at: nowIso(),
    };
    store.incidents.unshift(inc);
    this.addEvent({
      event_type: "INCIDENT_CREATED",
      severity: inc.severity === "Critical" ? "critical" : "warning",
      source: "Operations Console",
      title: `New Incident Logged: ${inc.code}`,
      description: `${inc.name} (${inc.disaster_type}) affecting ~${inc.population_affected.toLocaleString()} simulated people.`,
    });
    return inc;
  },

  updateIncident(id: string, patch: Partial<Incident>): Incident | null {
    const store = getStore();
    const inc = store.incidents.find((i) => i.id === id);
    if (!inc) return null;
    Object.assign(inc, patch, { updated_at: nowIso() });
    this.addEvent({
      event_type: "INCIDENT_UPDATED",
      severity: inc.status === "Resolved" ? "success" : "info",
      source: "Operations Console",
      title: `Incident ${inc.code} Updated`,
      description: `Status: ${inc.status}, Severity: ${inc.severity}.`,
    });
    return inc;
  },

  mutateInventory(params: {
    action: "allocate" | "release" | "replenish" | "add";
    warehouse_id: string;
    supply_type: SupplyType;
    quantity: number;
    unit?: string;
    expiration_date?: string | null;
  }): { ok: true; item: InventoryItem } | { ok: false; error: string } {
    const store = getStore();
    const warehouse = store.warehouses.find((w) => w.id === params.warehouse_id);
    if (!warehouse) {
      return { ok: false, error: "Warehouse not found." };
    }

    let item = store.inventory.find(
      (i) => i.warehouse_id === params.warehouse_id && i.supply_type === params.supply_type
    );

    if (params.action === "add" && !item) {
      item = {
        id: nextId("inv"),
        warehouse_id: params.warehouse_id,
        supply_type: params.supply_type,
        quantity: params.quantity,
        reserved_quantity: 0,
        unit: params.unit ?? "units",
        expiration_date: params.expiration_date ?? null,
        is_simulated: true,
        updated_at: nowIso(),
      };
      store.inventory.push(item);
      this.addEvent({
        event_type: "INVENTORY_ADDED",
        severity: "success",
        source: "Inventory Management",
        title: `Added ${params.quantity} ${item.unit} of ${params.supply_type}`,
        description: `Stocked at ${warehouse.code}.`,
      });
      return { ok: true, item };
    }

    if (!item) {
      return { ok: false, error: `No inventory record for ${params.supply_type} at ${warehouse.code}.` };
    }

    if (params.action === "allocate") {
      const available = item.quantity - item.reserved_quantity;
      if (params.quantity > available) {
        return {
          ok: false,
          error: `Cannot allocate ${params.quantity} ${item.unit} of ${params.supply_type}. Only ${available} available at ${warehouse.code}.`,
        };
      }
      item.reserved_quantity += params.quantity;
    } else if (params.action === "release") {
      if (params.quantity > item.reserved_quantity) {
        return {
          ok: false,
          error: `Cannot release ${params.quantity} ${item.unit}; only ${item.reserved_quantity} reserved.`,
        };
      }
      item.reserved_quantity -= params.quantity;
    } else if (params.action === "replenish" || params.action === "add") {
      item.quantity += params.quantity;
      this.addEvent({
        event_type: "INVENTORY_REPLENISHED",
        severity: "success",
        source: "Supply Chain Ops",
        title: `Replenished ${params.supply_type} (+${params.quantity})`,
        description: `${warehouse.code} total stock is now ${item.quantity} ${item.unit}.`,
      });
    }

    item.updated_at = nowIso();
    return { ok: true, item };
  },

  createMission(params: {
    incident_id: string;
    warehouse_id: string;
    vehicle_id?: string | null;
    supplies: SupplyMap;
    priority?: Incident["severity"];
    ai_rationale?: string;
  }): { ok: true; mission: Mission } | { ok: false; error: string } {
    const store = getStore();
    const incident = store.incidents.find((i) => i.id === params.incident_id);
    if (!incident) return { ok: false, error: "Incident not found." };

    const warehouse = store.warehouses.find((w) => w.id === params.warehouse_id);
    if (!warehouse) return { ok: false, error: "Warehouse not found." };

    // Prevent duplicate active mission for the same incident + warehouse + vehicle
    const existingDuplicate = store.missions.find(
      (m) =>
        m.incident_id === incident.id &&
        m.warehouse_id === warehouse.id &&
        ["Pending", "Planning", "Assigned", "Dispatched", "In Transit"].includes(m.status) &&
        params.vehicle_id &&
        m.vehicle_id === params.vehicle_id
    );
    if (existingDuplicate) {
      return { ok: false, error: `Active mission ${existingDuplicate.code} already assigned with this vehicle.` };
    }

    const vehicle = params.vehicle_id
      ? store.vehicles.find((v) => v.id === params.vehicle_id) ?? null
      : null;

    if (vehicle && vehicle.status !== "Available") {
      return { ok: false, error: `Vehicle ${vehicle.code} is currently ${vehicle.status}.` };
    }

    // Validate & reserve inventory
    const entries = Object.entries(params.supplies).filter(([, qty]) => (qty ?? 0) > 0);
    if (entries.length === 0) {
      return { ok: false, error: "At least one supply quantity must be greater than zero." };
    }

    for (const [supplyKey, rawQty] of entries) {
      const qty = rawQty ?? 0;
      const item = store.inventory.find(
        (i) => i.warehouse_id === warehouse.id && i.supply_type === supplyKey
      );
      const avail = item ? item.quantity - item.reserved_quantity : 0;
      if (qty > avail) {
        return {
          ok: false,
          error: `Insufficient ${supplyKey} at ${warehouse.code}: requested ${qty}, available ${avail}.`,
        };
      }
    }

    for (const [supplyKey, rawQty] of entries) {
      this.mutateInventory({
        action: "allocate",
        warehouse_id: warehouse.id,
        supply_type: supplyKey as SupplyType,
        quantity: rawQty ?? 0,
      });
    }

    const planned = planRiskAwareRoute({
      originLat: warehouse.latitude,
      originLng: warehouse.longitude,
      originName: warehouse.name,
      destLat: incident.latitude,
      destLng: incident.longitude,
      destName: incident.location,
      activeIncidents: store.incidents,
      vehicle,
    });

    const num = 201 + store.missions.length;
    const status: MissionStatus = vehicle ? "Assigned" : "Pending";
    if (vehicle) {
      vehicle.status = "Assigned";
      vehicle.latitude = warehouse.latitude;
      vehicle.longitude = warehouse.longitude;
      vehicle.updated_at = nowIso();
    }

    const mission: Mission = {
      id: nextId("msn"),
      code: `MSN-VJA-${num}`,
      incident_id: incident.id,
      warehouse_id: warehouse.id,
      vehicle_id: vehicle?.id ?? null,
      destination_name: incident.location,
      destination_lat: incident.latitude,
      destination_lng: incident.longitude,
      supplies: params.supplies,
      route: planned.waypoints,
      route_risk_score: planned.routeRiskScore,
      eta_minutes: planned.etaMinutes,
      distance_km: planned.distanceKm,
      priority: params.priority ?? incident.severity,
      status,
      progress_percentage: 0,
      ai_rationale: params.ai_rationale,
      is_simulated: true,
      created_at: nowIso(),
      updated_at: nowIso(),
    };

    store.missions.unshift(mission);
    this.addEvent({
      event_type: "MISSION_CREATED",
      severity: mission.priority === "Critical" ? "warning" : "info",
      source: "Mission Planning Agent",
      title: `Created Mission ${mission.code}`,
      description: `Staged relief delivery from ${warehouse.code} to ${incident.location} (${planned.distanceKm} km, ETA ${planned.etaMinutes}m).`,
    });

    return { ok: true, mission };
  },

  dispatchMission(id: string): { ok: true; mission: Mission } | { ok: false; error: string } {
    const store = getStore();
    const mission = store.missions.find((m) => m.id === id);
    if (!mission) return { ok: false, error: "Mission not found." };
    if (["Delivered", "Cancelled", "Failed"].includes(mission.status)) {
      return { ok: false, error: `Cannot dispatch a mission with status ${mission.status}.` };
    }

    // Assign an available vehicle if none assigned yet
    let vehicle = mission.vehicle_id
      ? store.vehicles.find((v) => v.id === mission.vehicle_id) ?? null
      : null;

    if (!vehicle) {
      vehicle =
        store.vehicles.find(
          (v) => v.status === "Available" && v.warehouse_id === mission.warehouse_id
        ) ??
        store.vehicles.find((v) => v.status === "Available") ??
        null;
      if (!vehicle) {
        return { ok: false, error: "No available vehicles in fleet to dispatch this mission." };
      }
      mission.vehicle_id = vehicle.id;
    }

    vehicle.status = "In Transit";
    vehicle.updated_at = nowIso();
    mission.status = "Dispatched";
    mission.progress_percentage = Math.max(mission.progress_percentage, 8);
    mission.updated_at = nowIso();

    const incident = store.incidents.find((i) => i.id === mission.incident_id);
    if (incident && incident.status === "Active") {
      incident.status = "Responding";
      incident.updated_at = nowIso();
    }

    this.addEvent({
      event_type: "MISSION_DISPATCHED",
      severity: "success",
      source: "Mission Coordinator Agent",
      title: `Dispatched ${mission.code} (${vehicle.code})`,
      description: `Convoy en route to ${mission.destination_name}. Estimated arrival in ${mission.eta_minutes} minutes.`,
    });
    this.addAgentLog({
      agent_id: "delivery-tracking",
      agent_name: "Delivery Tracking Agent",
      level: "info",
      message: `Initiated telemetry tracking for ${mission.code} via ${vehicle.code}.`,
      metadata: { missionId: mission.id, vehicleCode: vehicle.code },
    });

    return { ok: true, mission };
  },

  completeMission(id: string): { ok: true; mission: Mission } | { ok: false; error: string } {
    const store = getStore();
    const mission = store.missions.find((m) => m.id === id);
    if (!mission) return { ok: false, error: "Mission not found." };
    if (mission.status === "Delivered") {
      return { ok: true, mission };
    }
    if (mission.status === "Cancelled") {
      return { ok: false, error: "Cannot complete a cancelled mission." };
    }

    // Deduct allocated supplies from warehouse quantity and reserved_quantity
    for (const [supplyKey, rawQty] of Object.entries(mission.supplies)) {
      const qty = rawQty ?? 0;
      if (qty <= 0) continue;
      const item = store.inventory.find(
        (i) => i.warehouse_id === mission.warehouse_id && i.supply_type === supplyKey
      );
      if (item) {
        const deductReserved = Math.min(item.reserved_quantity, qty);
        item.reserved_quantity -= deductReserved;
        item.quantity = Math.max(item.reserved_quantity, item.quantity - qty);
        item.updated_at = nowIso();
      }
    }

    mission.status = "Delivered";
    mission.progress_percentage = 100;
    mission.eta_minutes = 0;
    mission.updated_at = nowIso();

    if (mission.vehicle_id) {
      const vehicle = store.vehicles.find((v) => v.id === mission.vehicle_id);
      if (vehicle) {
        vehicle.status = "Available";
        vehicle.latitude = mission.destination_lat;
        vehicle.longitude = mission.destination_lng;
        vehicle.fuel_level = Math.max(25, vehicle.fuel_level - 8);
        vehicle.updated_at = nowIso();
      }
    }

    this.addEvent({
      event_type: "MISSION_DELIVERED",
      severity: "success",
      source: "Delivery Tracking Agent",
      title: `Delivery Completed: ${mission.code}`,
      description: `Relief cargo arrived at ${mission.destination_name}; warehouse inventory reconciled.`,
    });
    this.addAgentLog({
      agent_id: "impact-analysis",
      agent_name: "Impact Analysis Agent",
      level: "success",
      message: `Recorded delivery completion for ${mission.code}; updated population served metrics.`,
      metadata: { missionCode: mission.code },
    });

    return { ok: true, mission };
  },

  cancelMission(id: string): { ok: true; mission: Mission } | { ok: false; error: string } {
    const store = getStore();
    const mission = store.missions.find((m) => m.id === id);
    if (!mission) return { ok: false, error: "Mission not found." };
    if (mission.status === "Delivered") {
      return { ok: false, error: "Cannot cancel an already delivered mission." };
    }
    if (mission.status === "Cancelled") {
      return { ok: true, mission };
    }

    // Release reserved inventory
    for (const [supplyKey, rawQty] of Object.entries(mission.supplies)) {
      const qty = rawQty ?? 0;
      if (qty <= 0) continue;
      const item = store.inventory.find(
        (i) => i.warehouse_id === mission.warehouse_id && i.supply_type === supplyKey
      );
      if (item) {
        item.reserved_quantity = Math.max(0, item.reserved_quantity - qty);
        item.updated_at = nowIso();
      }
    }

    if (mission.vehicle_id) {
      const vehicle = store.vehicles.find((v) => v.id === mission.vehicle_id);
      if (vehicle) {
        vehicle.status = "Available";
        vehicle.updated_at = nowIso();
      }
    }

    mission.status = "Cancelled";
    mission.updated_at = nowIso();

    this.addEvent({
      event_type: "MISSION_CANCELLED",
      severity: "warning",
      source: "Operations Console",
      title: `Mission Cancelled: ${mission.code}`,
      description: `Reserved supplies returned to warehouse pool.`,
    });

    return { ok: true, mission };
  },

  updateMission(id: string, patch: Partial<Mission>): Mission | null {
    const store = getStore();
    const mission = store.missions.find((m) => m.id === id);
    if (!mission) return null;
    if (patch.status === "Delivered") {
      const res = this.completeMission(id);
      return res.ok ? res.mission : null;
    }
    if (patch.status === "Cancelled") {
      const res = this.cancelMission(id);
      return res.ok ? res.mission : null;
    }
    Object.assign(mission, patch, { updated_at: nowIso() });
    return mission;
  },

  stepSimulation(speedMultiplier?: 1 | 2 | 4): {
    updatedMissions: number;
    completedNow: string[];
    simulation: DemoStoreData["simulation"];
  } {
    const store = getStore();
    if (speedMultiplier) {
      store.simulation.speedMultiplier = speedMultiplier;
    }
    const speed = store.simulation.speedMultiplier;
    const stepDelta = 12 * speed;
    let updatedMissions = 0;
    const completedNow: string[] = [];

    for (const mission of store.missions) {
      if (mission.status === "Dispatched") {
        mission.status = "In Transit";
        mission.progress_percentage = Math.min(99, mission.progress_percentage + stepDelta);
        mission.eta_minutes = Math.max(1, Math.round(mission.eta_minutes * 0.85));
        mission.updated_at = nowIso();
        updatedMissions += 1;
      } else if (mission.status === "In Transit") {
        const nextProgress = mission.progress_percentage + stepDelta;
        if (nextProgress >= 100) {
          this.completeMission(mission.id);
          completedNow.push(mission.code);
          updatedMissions += 1;
        } else {
          mission.progress_percentage = nextProgress;
          mission.eta_minutes = Math.max(1, Math.round(((100 - nextProgress) / 100) * Math.max(10, mission.distance_km * 2.2)));
          mission.updated_at = nowIso();
          if (mission.vehicle_id) {
            const vehicle = store.vehicles.find((v) => v.id === mission.vehicle_id);
            if (vehicle) {
              const coords = interpolateAlongRoute(mission, nextProgress);
              vehicle.latitude = coords.lat;
              vehicle.longitude = coords.lng;
              vehicle.status = "In Transit";
              vehicle.updated_at = nowIso();
            }
          }
          updatedMissions += 1;
        }
      }
    }

    store.simulation.tickCount += 1;
    store.simulation.lastTickAt = nowIso();

    if (updatedMissions > 0) {
      this.updateAgentState("delivery-tracking", {
        status: "Working",
        currentTask: `Tracking active convoys (tick #${store.simulation.tickCount})`,
      });
    }

    return {
      updatedMissions,
      completedNow,
      simulation: store.simulation,
    };
  },

  setSimulationRunning(running: boolean, speedMultiplier?: 1 | 2 | 4) {
    const store = getStore();
    store.simulation.running = running;
    if (speedMultiplier) {
      store.simulation.speedMultiplier = speedMultiplier;
      store.settings.simulationSpeed = speedMultiplier;
    }
    return store.simulation;
  },

  updateSettings(patch: Partial<SystemSettings>): SystemSettings {
    const store = getStore();
    Object.assign(store.settings, patch);
    if (patch.simulationSpeed) {
      store.simulation.speedMultiplier = patch.simulationSpeed;
    }
    return store.settings;
  },

  getAnalyticsSummary(): AnalyticsSummary {
    const store = getStore();
    const enrichedInv = enrichInventory(store.inventory, store.warehouses);
    const shortages = computeShortageAlerts(store.incidents, enrichedInv);

    const severities: Array<Incident["severity"]> = ["Critical", "High", "Medium", "Low"];
    const severityDistribution = severities.map((sev) => {
      const matching = store.incidents.filter((i) => i.severity === sev);
      return {
        severity: sev,
        count: matching.length,
        population: matching.reduce((s, i) => s + i.population_affected, 0),
      };
    });

    const deliveredMissions = store.missions.filter((m) => m.status === "Delivered");
    const supplyDemandVsFulfillment = ALL_SUPPLY_TYPES.map((supplyType) => {
      const demanded = store.incidents
        .filter((i) => i.status !== "Resolved")
        .reduce((s, i) => s + (i.required_supplies[supplyType] ?? 0), 0);
      const available = enrichedInv
        .filter((i) => i.supply_type === supplyType)
        .reduce((s, i) => s + i.available_quantity, 0);
      const delivered = deliveredMissions.reduce(
        (s, m) => s + (m.supplies[supplyType] ?? 0),
        0
      );
      return { supplyType, demanded, available, delivered };
    });

    const statuses: MissionStatus[] = [
      "Pending",
      "Assigned",
      "Dispatched",
      "In Transit",
      "Delivered",
      "Cancelled",
    ];
    const missionStatusBreakdown = statuses
      .map((status) => ({
        status,
        count: store.missions.filter((m) => m.status === status).length,
      }))
      .filter((s) => s.count > 0);

    const warehouseUtilization = store.warehouses.map((wh) => {
      const usedUnits = store.inventory
        .filter((i) => i.warehouse_id === wh.id)
        .reduce((s, i) => s + i.quantity, 0);
      return {
        code: wh.code,
        name: wh.name.replace(" [Simulated]", ""),
        usedUnits,
        capacity: wh.capacity,
        utilizationPct: Math.min(100, Math.round((usedUnits / wh.capacity) * 100)),
      };
    });

    const agentPerformance = store.agents.map((a) => {
      const runs = store.agentRuns.filter((r) => r.agent_id === a.id);
      const avgDurationMs =
        runs.length > 0
          ? Math.round(runs.reduce((s, r) => s + r.duration_ms, 0) / runs.length)
          : 180;
      return {
        agentName: a.name.replace(" Agent", ""),
        avgDurationMs,
        successRate: a.successRate,
        tasks: a.taskCount,
      };
    });

    const suppliesDeliveredUnits = deliveredMissions.reduce(
      (sum, m) =>
        sum + Object.values(m.supplies).reduce((s, v) => s + (v ?? 0), 0),
      0
    );

    const deliveriesOverTime = [
      { label: "T-4h", delivered: 1, dispatched: 2, efficiency: 78 },
      { label: "T-3h", delivered: 1, dispatched: 2, efficiency: 82 },
      { label: "T-2h", delivered: 2, dispatched: 3, efficiency: 86 },
      { label: "T-1h", delivered: Math.max(2, deliveredMissions.length - 1), dispatched: 4, efficiency: 88 },
      {
        label: "Now",
        delivered: deliveredMissions.length,
        dispatched: store.missions.filter((m) =>
          ["Dispatched", "In Transit", "Delivered"].includes(m.status)
        ).length,
        efficiency:
          store.missions.length > 0
            ? Math.min(
                99,
                Math.round(
                  ((deliveredMissions.length +
                    store.missions.filter((m) => m.status === "In Transit").length * 0.6) /
                    store.missions.length) *
                    100
                )
              )
            : 90,
      },
    ];

    return {
      deliveriesOverTime,
      severityDistribution,
      supplyDemandVsFulfillment,
      missionStatusBreakdown,
      warehouseUtilization,
      agentPerformance,
      impactMetrics: {
        peopleServed: suppliesDeliveredUnits * 4,
        suppliesDeliveredUnits,
        missionsCompleted: deliveredMissions.length,
        deliveryEfficiencyPct: deliveriesOverTime[deliveriesOverTime.length - 1].efficiency,
        remainingShortagesCount: shortages.length,
      },
      recentRuns: store.agentRuns.slice(0, 16),
    };
  },
};
