import { z } from "zod";

export const disasterTypeSchema = z.enum([
  "Flood",
  "Cyclone",
  "Earthquake",
  "Wildfire",
  "Landslide",
  "Industrial accident",
]);

export const severitySchema = z.enum(["Critical", "High", "Medium", "Low"]);

export const incidentStatusSchema = z.enum([
  "Active",
  "Monitoring",
  "Responding",
  "Contained",
  "Resolved",
]);

export const supplyTypeSchema = z.enum([
  "Drinking water",
  "Food kits",
  "Medical kits",
  "Blankets",
  "Rescue equipment",
  "Emergency shelter kits",
]);

export const supplyMapSchema = z
  .partialRecord(supplyTypeSchema, z.number().int().min(0))
  .default({});

export const createIncidentSchema = z.object({
  name: z.string().trim().min(3).max(160),
  disaster_type: disasterTypeSchema,
  location: z.string().trim().min(2).max(160),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  severity: severitySchema,
  population_affected: z.number().int().min(0).max(5_000_000),
  required_supplies: supplyMapSchema.optional(),
  weather_context: z
    .object({
      rainfall_mm_hr: z.number().min(0).max(500).default(45),
      wind_kmh: z.number().min(0).max(350).default(35),
      water_level_m: z.number().min(0).max(30).optional(),
      advisory: z.string().max(300).optional(),
    })
    .optional(),
});

export const updateIncidentSchema = z.object({
  name: z.string().trim().min(3).max(160).optional(),
  disaster_type: disasterTypeSchema.optional(),
  location: z.string().trim().min(2).max(160).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  severity: severitySchema.optional(),
  population_affected: z.number().int().min(0).max(5_000_000).optional(),
  required_supplies: supplyMapSchema.optional(),
  status: incidentStatusSchema.optional(),
});

export const inventoryActionSchema = z.object({
  action: z.enum(["allocate", "release", "replenish", "add"]),
  warehouse_id: z.string().min(1),
  supply_type: supplyTypeSchema,
  quantity: z.number().int().min(1).max(1_000_000),
  unit: z.string().trim().min(1).max(30).optional(),
  expiration_date: z.string().nullable().optional(),
});

export const createMissionSchema = z.object({
  incident_id: z.string().min(1),
  warehouse_id: z.string().min(1),
  vehicle_id: z.string().min(1).nullable().optional(),
  supplies: supplyMapSchema,
  priority: severitySchema.optional(),
});

export const updateMissionSchema = z.object({
  vehicle_id: z.string().min(1).nullable().optional(),
  priority: severitySchema.optional(),
  status: z
    .enum([
      "Pending",
      "Planning",
      "Assigned",
      "Dispatched",
      "In Transit",
      "Delivered",
      "Failed",
      "Cancelled",
    ])
    .optional(),
  progress_percentage: z.number().int().min(0).max(100).optional(),
});

export const orchestrateSchema = z.object({
  incidentId: z.string().optional(),
  simulateFloodScenario: z.boolean().optional(),
  autoCreateMissions: z.boolean().optional(),
});

export const analyzeIncidentSchema = z.object({
  incidentId: z.string().min(1),
});

export const simulationControlSchema = z.object({
  speedMultiplier: z.union([z.literal(1), z.literal(2), z.literal(4)]).optional(),
  tickOnly: z.boolean().optional(),
});

export const settingsUpdateSchema = z.object({
  aiMode: z.enum(["auto", "deterministic"]).optional(),
  simulationSpeed: z.union([z.literal(1), z.literal(2), z.literal(4)]).optional(),
  criticalAlertsEnabled: z.boolean().optional(),
  shortageThresholdPct: z.number().int().min(5).max(80).optional(),
  operationalRegion: z.string().trim().min(3).max(120).optional(),
});
