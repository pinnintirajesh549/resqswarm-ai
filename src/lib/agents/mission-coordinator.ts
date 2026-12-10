import { runStructuredGemini } from "@/lib/ai/gemini";
import { buildCoordinatorPrompt, coordinatorAiSchema } from "@/lib/ai/prompts/swarm-prompts";
import type { ShortageAlert } from "@/types/inventory";

export interface CoordinatorInput {
  topIncidentCode: string;
  shortages: ShortageAlert[];
  plannedMissionsCount: number;
  avgRouteRisk: number;
  allowAi: boolean;
}

export interface CoordinatorOutput {
  operationalPlanSummary: string;
  recommendations: string[];
  conflictResolutionNote: string;
  consensusConfidence: number;
  modelUsed: string;
}

export async function runMissionCoordinatorAgent(
  input: CoordinatorInput
): Promise<CoordinatorOutput> {
  const aiResult = await runStructuredGemini({
    prompt: buildCoordinatorPrompt({
      topIncidentCode: input.topIncidentCode,
      shortages: input.shortages,
      plannedMissionsCount: input.plannedMissionsCount,
      avgRouteRisk: input.avgRouteRisk,
    }),
    schema: coordinatorAiSchema,
    allowAi: input.allowAi,
    fallback: () => ({
      operationalPlanSummary: `Swarm consensus staged ${input.plannedMissionsCount} simulated relief mission(s) prioritizing ${input.topIncidentCode} with average simulated corridor risk ${input.avgRouteRisk}.`,
      recommendations: [
        "Dispatch assigned amphibious and medical convoys to Critical flood zones first [Simulated].",
        "Trigger replenishment order for deficit food and drinking water reserves.",
        "Monitor simulated route risk scores and re-route if embankment overflow escalates.",
      ],
      conflictResolutionNote:
        "Resolved warehouse stock contention by splitting batch quotas across WH-VJA-01, WH-VJA-02, and WH-VJA-03 without exceeding vehicle capacity.",
    }),
  });

  return {
    ...aiResult.data,
    consensusConfidence: input.shortages.length > 2 ? 0.89 : 0.95,
    modelUsed: aiResult.modelUsed,
  };
}
