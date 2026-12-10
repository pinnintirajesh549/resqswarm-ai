import { runStructuredGemini } from "@/lib/ai/gemini";
import { buildImpactPrompt, impactAiSchema } from "@/lib/ai/prompts/swarm-prompts";
import type { ShortageAlert } from "@/types/inventory";
import type { Mission } from "@/types/mission";

export interface ImpactAnalysisOutput {
  peopleServed: number;
  suppliesDeliveredUnits: number;
  missionsCompleted: number;
  deliveryEfficiencyPct: number;
  remainingShortagesCount: number;
  executiveSummary: string;
  strategicRecommendations: string[];
  modelUsed: string;
}

export async function runImpactAnalysisAgent(params: {
  missions: Mission[];
  shortages: ShortageAlert[];
  allowAi: boolean;
}): Promise<ImpactAnalysisOutput> {
  const delivered = params.missions.filter((m) => m.status === "Delivered");
  const suppliesDeliveredUnits = delivered.reduce(
    (sum, m) => sum + Object.values(m.supplies).reduce((s, v) => s + (v ?? 0), 0),
    0
  );
  const peopleServed = suppliesDeliveredUnits * 4;
  const deliveryEfficiencyPct =
    params.missions.length > 0
      ? Math.min(
          99,
          Math.round(
            ((delivered.length +
              params.missions.filter((m) => m.status === "In Transit").length * 0.65) /
              params.missions.length) *
              100
          )
        )
      : 92;

  const aiResult = await runStructuredGemini({
    prompt: buildImpactPrompt({
      peopleServed,
      suppliesDeliveredUnits,
      missionsCompleted: delivered.length,
      shortagesCount: params.shortages.length,
    }),
    schema: impactAiSchema,
    allowAi: params.allowAi,
    fallback: () => ({
      executiveSummary: `Simulated relief operations have delivered ${suppliesDeliveredUnits.toLocaleString()} supply units across ${delivered.length} completed missions, serving an estimated ${peopleServed.toLocaleString()} people at ${deliveryEfficiencyPct}% efficiency.`,
      strategicRecommendations: [
        "Keep simulation running to complete in-transit missions and update shelter fulfillment.",
        "Replenish critical deficit items before launching a third relief wave.",
      ],
    }),
  });

  return {
    peopleServed,
    suppliesDeliveredUnits,
    missionsCompleted: delivered.length,
    deliveryEfficiencyPct,
    remainingShortagesCount: params.shortages.length,
    executiveSummary: aiResult.data.executiveSummary,
    strategicRecommendations: aiResult.data.strategicRecommendations,
    modelUsed: aiResult.modelUsed,
  };
}
