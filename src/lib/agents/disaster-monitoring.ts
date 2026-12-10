import { runStructuredGemini } from "@/lib/ai/gemini";
import { buildMonitoringPrompt, monitoringAiSchema } from "@/lib/ai/prompts/swarm-prompts";
import type { Incident, SeverityLevel } from "@/types/incident";

export interface MonitoringAgentInput {
  incidents: Incident[];
  allowAi: boolean;
}

export interface MonitoringAgentOutput {
  highestRiskIncidentCode: string;
  highestRiskScore: number;
  flaggedCriticalCount: number;
  peakRainfallMmHr: number;
  summary: string;
  recommendedActions: string[];
  modelUsed: string;
}

function severityWeight(sev: SeverityLevel): number {
  switch (sev) {
    case "Critical":
      return 40;
    case "High":
      return 28;
    case "Medium":
      return 16;
    case "Low":
      return 8;
  }
}

export async function runDisasterMonitoringAgent(
  input: MonitoringAgentInput
): Promise<MonitoringAgentOutput> {
  const active = input.incidents.filter((i) => i.status !== "Resolved");
  const scored = active.map((inc) => {
    const rain = inc.weather_context.rainfall_mm_hr ?? 0;
    const wind = inc.weather_context.wind_kmh ?? 0;
    const water = (inc.weather_context.water_level_m ?? 0) * 5;
    const score = Math.min(
      100,
      Math.round(severityWeight(inc.severity) + rain * 0.4 + wind * 0.18 + water)
    );
    return { inc, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  const peakRainfallMmHr = Math.max(
    0,
    ...active.map((i) => i.weather_context.rainfall_mm_hr ?? 0)
  );
  const flaggedCriticalCount = active.filter((i) => i.severity === "Critical").length;

  const aiResult = await runStructuredGemini({
    prompt: buildMonitoringPrompt(active),
    schema: monitoringAiSchema,
    allowAi: input.allowAi,
    fallback: () => ({
      summary: top
        ? `Simulated telemetry flags ${top.inc.code} (${top.inc.location}) at risk score ${top.score}/100 with ${peakRainfallMmHr} mm/hr peak simulated rainfall.`
        : "All simulated zones are currently stable.",
      highestRiskIncidentCode: top?.inc.code ?? "NONE",
      recommendedActions: [
        "Escalate amphibious & water relief staging for Critical flood sectors [Simulated].",
        "Continuously poll simulated river-crest & slope-saturation indicators.",
      ],
    }),
  });

  return {
    highestRiskIncidentCode: aiResult.data.highestRiskIncidentCode,
    highestRiskScore: top?.score ?? 0,
    flaggedCriticalCount,
    peakRainfallMmHr,
    summary: aiResult.data.summary,
    recommendedActions: aiResult.data.recommendedActions,
    modelUsed: aiResult.modelUsed,
  };
}
