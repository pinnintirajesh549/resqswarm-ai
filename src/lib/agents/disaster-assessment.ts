import { runStructuredGemini } from "@/lib/ai/gemini";
import { assessmentAiSchema, buildAssessmentPrompt } from "@/lib/ai/prompts/swarm-prompts";
import type { Incident, SeverityLevel } from "@/types/incident";

export interface AssessmentAgentInput {
  incidents: Incident[];
  allowAi: boolean;
}

export interface PrioritizedIncident {
  incidentId: string;
  code: string;
  location: string;
  priorityScore: number;
  severity: SeverityLevel;
  populationAffected: number;
}

export interface AssessmentAgentOutput {
  prioritized: PrioritizedIncident[];
  totalAffectedPopulation: number;
  triageSummary: string;
  criticalNeeds: string[];
  modelUsed: string;
}

function basePriority(sev: SeverityLevel): number {
  switch (sev) {
    case "Critical":
      return 60;
    case "High":
      return 42;
    case "Medium":
      return 24;
    case "Low":
      return 12;
  }
}

export async function runDisasterAssessmentAgent(
  input: AssessmentAgentInput
): Promise<AssessmentAgentOutput> {
  const active = input.incidents.filter((i) => i.status !== "Resolved");
  const prioritized: PrioritizedIncident[] = active
    .map((inc) => {
      const popFactor = Math.min(35, Math.round(inc.population_affected / 600));
      const vulnFactor = (inc.vulnerable_groups?.length ?? 0) * 3;
      const priorityScore = Math.min(100, basePriority(inc.severity) + popFactor + vulnFactor);
      return {
        incidentId: inc.id,
        code: inc.code,
        location: inc.location,
        priorityScore,
        severity: inc.severity,
        populationAffected: inc.population_affected,
      };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);

  const totalAffectedPopulation = active.reduce(
    (s, i) => s + i.population_affected,
    0
  );

  const aiResult = await runStructuredGemini({
    prompt: buildAssessmentPrompt(active),
    schema: assessmentAiSchema,
    allowAi: input.allowAi,
    fallback: () => ({
      triageSummary: prioritized[0]
        ? `Triaged ${active.length} active simulated zones (${totalAffectedPopulation.toLocaleString()} affected). Highest urgency: ${prioritized[0].code} (${prioritized[0].location}).`
        : "No active simulated zones require triage.",
      prioritizedIncidentCodes: prioritized.map((p) => p.code),
      criticalNeeds: ["Drinking water", "Food kits", "Medical kits", "Rescue equipment"],
    }),
  });

  return {
    prioritized,
    totalAffectedPopulation,
    triageSummary: aiResult.data.triageSummary,
    criticalNeeds: aiResult.data.criticalNeeds,
    modelUsed: aiResult.modelUsed,
  };
}
