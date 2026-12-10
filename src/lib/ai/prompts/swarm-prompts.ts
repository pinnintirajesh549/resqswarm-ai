import { z } from "zod";
import type { Incident } from "@/types/incident";
import type { ShortageAlert } from "@/types/inventory";

const SAFETY_PREAMBLE = `
STRICT GUARDRAILS FOR SIMULATED DISASTER LOGISTICS:
1. All incidents, weather metrics, populations, routes, and vehicles are SIMULATED demo data.
2. NEVER invent real-time weather data beyond the supplied simulated context.
3. NEVER claim that any route or road is verified safe in the real world.
4. NEVER invent vehicle GPS positions or claim real-world emergency dispatch occurred.
5. NEVER fabricate affected population numbers beyond the supplied simulated records.
6. Return ONLY valid JSON matching the requested schema.
`.trim();

export const monitoringAiSchema = z.object({
  summary: z.string().max(400),
  highestRiskIncidentCode: z.string(),
  recommendedActions: z.array(z.string().max(180)).min(1).max(4),
});

export const assessmentAiSchema = z.object({
  triageSummary: z.string().max(400),
  prioritizedIncidentCodes: z.array(z.string()).min(1).max(6),
  criticalNeeds: z.array(z.string().max(120)).min(1).max(5),
});

export const coordinatorAiSchema = z.object({
  operationalPlanSummary: z.string().max(450),
  recommendations: z.array(z.string().max(200)).min(2).max(5),
  conflictResolutionNote: z.string().max(250),
});

export const impactAiSchema = z.object({
  executiveSummary: z.string().max(450),
  strategicRecommendations: z.array(z.string().max(200)).min(2).max(4),
});

export function buildMonitoringPrompt(incidents: Incident[]): string {
  const compact = incidents.map((i) => ({
    code: i.code,
    name: i.name,
    type: i.disaster_type,
    severity: i.severity,
    weather: i.weather_context,
    status: i.status,
  }));
  return `${SAFETY_PREAMBLE}

Role: Disaster Monitoring Agent.
Analyze the following SIMULATED incident telemetry in Vijayawada, India and return JSON:
{
  "summary": "concise operational telemetry summary",
  "highestRiskIncidentCode": "incident code",
  "recommendedActions": ["action 1", "action 2"]
}

Simulated Incidents:
${JSON.stringify(compact)}`;
}

export function buildAssessmentPrompt(incidents: Incident[]): string {
  const compact = incidents.map((i) => ({
    code: i.code,
    location: i.location,
    severity: i.severity,
    population_affected: i.population_affected,
    vulnerable_groups: i.vulnerable_groups ?? [],
    required_supplies: i.required_supplies,
  }));
  return `${SAFETY_PREAMBLE}

Role: Disaster Assessment Agent.
Prioritize these SIMULATED zones strictly from the supplied population and severity numbers. Return JSON:
{
  "triageSummary": "concise prioritization summary",
  "prioritizedIncidentCodes": ["code1", "code2"],
  "criticalNeeds": ["need 1", "need 2"]
}

Simulated Data:
${JSON.stringify(compact)}`;
}

export function buildCoordinatorPrompt(context: {
  topIncidentCode: string;
  shortages: ShortageAlert[];
  plannedMissionsCount: number;
  avgRouteRisk: number;
}): string {
  return `${SAFETY_PREAMBLE}

Role: Mission Coordinator Agent (Swarm Orchestrator).
Synthesize the specialist agent findings into a simulated operational plan. Never claim real-world dispatch or road safety. Return JSON:
{
  "operationalPlanSummary": "concise plan summary",
  "recommendations": ["recommendation 1", "recommendation 2", "recommendation 3"],
  "conflictResolutionNote": "how vehicle/stock contention was resolved"
}

Context:
${JSON.stringify(context)}`;
}

export function buildImpactPrompt(metrics: {
  peopleServed: number;
  suppliesDeliveredUnits: number;
  missionsCompleted: number;
  shortagesCount: number;
}): string {
  return `${SAFETY_PREAMBLE}

Role: Impact Analysis Agent.
Summarize simulated humanitarian relief performance from these exact metrics. Return JSON:
{
  "executiveSummary": "concise impact overview",
  "strategicRecommendations": ["rec 1", "rec 2"]
}

Metrics:
${JSON.stringify(metrics)}`;
}
