import { demoRepository } from "@/lib/database/demo-repository";
import { isGeminiConfigured } from "@/lib/ai/gemini";
import type { AgentRunRecord, OrchestrationResult } from "@/types/agent";
import { runDisasterMonitoringAgent } from "./disaster-monitoring";
import { runDisasterAssessmentAgent } from "./disaster-assessment";
import { runInventoryManagementAgent } from "./inventory-management";
import { runRouteOptimizationAgent } from "./route-optimization";
import { runMissionPlanningAgent } from "./mission-planning";
import { runMissionCoordinatorAgent } from "./mission-coordinator";
import { runDeliveryTrackingAgent } from "./delivery-tracking";
import { runImpactAnalysisAgent } from "./impact-analysis";

function makeUuidLike(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Shared Swarm Orchestration Engine executing the 8 specialized agents in sequence:
 * Disaster Monitoring -> Disaster Assessment -> Inventory Management -> Route Optimization
 * -> Mission Planning -> Mission Coordinator -> Delivery Tracking -> Impact Analysis
 */
export async function orchestrateSwarmWorkflow(options?: {
  incidentId?: string;
  simulateFloodScenario?: boolean;
  autoCreateMissions?: boolean;
}): Promise<OrchestrationResult> {
  const startedAt = new Date().toISOString();
  const workflowRunId = makeUuidLike();
  const store = demoRepository.getRawStore();
  const allowAi = isGeminiConfigured() && store.settings.aiMode !== "deterministic";

  if (options?.simulateFloodScenario) {
    store.simulation.scenarioActive = true;
    const existing = store.incidents.find((i) => i.code === "INC-VJA-101");
    if (existing) {
      demoRepository.updateIncident(existing.id, {
        severity: "Critical",
        status: "Active",
        population_affected: Math.max(existing.population_affected, 22400),
        weather_context: {
          rainfall_mm_hr: 96,
          wind_kmh: 58,
          water_level_m: 4.7,
          advisory: "Simulated Severe Flood Escalation",
        },
      });
    } else {
      demoRepository.createIncident({
        name: "Severe Flooding in Vijayawada — Central Basin [Simulated]",
        disaster_type: "Flood",
        location: "Budameru & Krishnalanka Corridor",
        latitude: 16.536,
        longitude: 80.641,
        severity: "Critical",
        population_affected: 22400,
        required_supplies: {
          "Drinking water": 3800,
          "Food kits": 2400,
          "Medical kits": 450,
          Blankets: 1200,
          "Rescue equipment": 140,
          "Emergency shelter kits": 320,
        },
        weather_context: {
          rainfall_mm_hr: 96,
          wind_kmh: 58,
          water_level_m: 4.7,
          advisory: "Simulated Severe Flood Escalation",
        },
      });
    }
    demoRepository.addEvent({
      event_type: "DISASTER_SIMULATED",
      severity: "critical",
      source: "Scenario Engine",
      title: "Simulated Scenario Activated: Severe Flooding in Vijayawada",
      description: "Escalated simulated flood telemetry and triggered 8-agent autonomous swarm orchestration.",
    });
  }

  const targetIncidents = options?.incidentId
    ? store.incidents.filter((i) => i.id === options.incidentId)
    : store.incidents;

  const steps: AgentRunRecord[] = [];
  let usedGemini = false;

  // 1. Disaster Monitoring Agent
  const t1 = Date.now();
  demoRepository.updateAgentState("disaster-monitoring", { status: "Working", currentTask: "Scanning simulated weather & incident feeds" });
  const monitoring = await runDisasterMonitoringAgent({
    incidents: targetIncidents,
    allowAi,
  });
  if (!monitoring.modelUsed.includes("deterministic")) usedGemini = true;
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "disaster-monitoring",
      agent_name: "Disaster Monitoring Agent",
      status: "Completed",
      model_used: monitoring.modelUsed,
      duration_ms: Math.max(12, Date.now() - t1),
      input_summary: { incidentCount: targetIncidents.length },
      output_summary: monitoring as unknown as Record<string, unknown>,
    })
  );
  demoRepository.addAgentLog({
    agent_id: "disaster-monitoring",
    agent_name: "Disaster Monitoring Agent",
    level: monitoring.flaggedCriticalCount > 0 ? "critical" : "info",
    message: monitoring.summary,
    metadata: { highestRisk: monitoring.highestRiskIncidentCode },
  });

  // 2. Disaster Assessment Agent
  const t2 = Date.now();
  demoRepository.updateAgentState("disaster-assessment", { status: "Working", currentTask: "Scoring population vulnerability & urgency" });
  const assessment = await runDisasterAssessmentAgent({
    incidents: targetIncidents,
    allowAi,
  });
  if (!assessment.modelUsed.includes("deterministic")) usedGemini = true;
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "disaster-assessment",
      agent_name: "Disaster Assessment Agent",
      status: "Completed",
      model_used: assessment.modelUsed,
      duration_ms: Math.max(12, Date.now() - t2),
      input_summary: { activeIncidents: targetIncidents.length },
      output_summary: {
        totalAffectedPopulation: assessment.totalAffectedPopulation,
        topZone: assessment.prioritized[0]?.code ?? "NONE",
        triageSummary: assessment.triageSummary,
      },
    })
  );
  demoRepository.addAgentLog({
    agent_id: "disaster-assessment",
    agent_name: "Disaster Assessment Agent",
    level: "warning",
    message: assessment.triageSummary,
    metadata: { prioritized: assessment.prioritized.slice(0, 3).map((p) => p.code) },
  });

  // 3. Inventory Management Agent
  const t3 = Date.now();
  demoRepository.updateAgentState("inventory-management", { status: "Working", currentTask: "Auditing warehouse stock & deficits" });
  const inventoryOut = await runInventoryManagementAgent({
    incidents: store.incidents,
    warehouses: store.warehouses,
    inventory: store.inventory,
  });
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "inventory-management",
      agent_name: "Inventory Management Agent",
      status: "Completed",
      model_used: "deterministic-rules",
      duration_ms: Math.max(8, Date.now() - t3),
      input_summary: { warehouses: store.warehouses.length },
      output_summary: {
        shortageCount: inventoryOut.shortages.length,
        totalAvailableUnits: inventoryOut.totalAvailableUnits,
        recommendation: inventoryOut.recommendation,
      },
    })
  );
  demoRepository.addAgentLog({
    agent_id: "inventory-management",
    agent_name: "Inventory Management Agent",
    level: inventoryOut.shortages.length > 0 ? "warning" : "success",
    message: inventoryOut.recommendation,
    metadata: { shortages: inventoryOut.shortages.map((s) => s.supply_type) },
  });

  // 4 & 5. Mission Planning + Route Optimization
  const t5 = Date.now();
  demoRepository.updateAgentState("mission-planning", { status: "Working", currentTask: "Matching fleet & supplies to priority zones" });
  const planning = await runMissionPlanningAgent({
    prioritized: assessment.prioritized,
    incidents: store.incidents,
    warehouses: store.warehouses,
    inventory: store.inventory,
    vehicles: store.vehicles,
    existingMissions: store.missions,
  });

  const t4 = Date.now();
  demoRepository.updateAgentState("route-optimization", { status: "Working", currentTask: "Computing A* risk-aware corridors" });
  const routePairs = planning.proposals
    .map((prop) => {
      const incident = store.incidents.find((i) => i.id === prop.incidentId);
      const warehouse = store.warehouses.find((w) => w.id === prop.warehouseId);
      const vehicle = prop.vehicleId
        ? store.vehicles.find((v) => v.id === prop.vehicleId) ?? null
        : null;
      return incident && warehouse ? { incident, warehouse, vehicle } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const routing = await runRouteOptimizationAgent({
    incidents: store.incidents,
    warehouses: store.warehouses,
    vehicles: store.vehicles,
    pairs: routePairs,
  });

  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "route-optimization",
      agent_name: "Route Optimization Agent",
      status: "Completed",
      model_used: "deterministic-a-star",
      duration_ms: Math.max(10, Date.now() - t4),
      input_summary: { candidatePairs: routePairs.length },
      output_summary: {
        routesComputed: routing.routes.length,
        avgRouteRisk: routing.avgRouteRisk,
        bypassedFloodNodesCount: routing.bypassedFloodNodesCount,
      },
    })
  );
  demoRepository.addAgentLog({
    agent_id: "route-optimization",
    agent_name: "Route Optimization Agent",
    level: "info",
    message: `Computed ${routing.routes.length} A* risk-aware routes (avg simulated risk ${routing.avgRouteRisk}, bypassed ${routing.bypassedFloodNodesCount} flood-prone nodes).`,
    metadata: { disclaimer: routing.disclaimer },
  });

  let createdMissionsCount = 0;
  if (options?.autoCreateMissions !== false) {
    for (const proposal of planning.proposals) {
      const created = demoRepository.createMission({
        incident_id: proposal.incidentId,
        warehouse_id: proposal.warehouseId,
        vehicle_id: proposal.vehicleId,
        supplies: proposal.supplies,
        priority: proposal.priority,
        ai_rationale: proposal.rationale,
      });
      if (created.ok) {
        createdMissionsCount += 1;
      }
    }
  }

  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "mission-planning",
      agent_name: "Mission Planning Agent",
      status: "Completed",
      model_used: "deterministic-allocator",
      duration_ms: Math.max(10, Date.now() - t5),
      input_summary: { prioritizedCount: assessment.prioritized.length },
      output_summary: {
        proposalsCount: planning.proposals.length,
        createdMissionsCount,
        duplicateConflictsAvoided: planning.duplicateConflictsAvoided,
      },
    })
  );
  demoRepository.addAgentLog({
    agent_id: "mission-planning",
    agent_name: "Mission Planning Agent",
    level: "success",
    message: `Generated ${planning.proposals.length} relief mission proposal(s), staged ${createdMissionsCount} new mission(s), avoided ${planning.duplicateConflictsAvoided} duplicate(s).`,
    metadata: { createdMissionsCount },
  });

  // 6. Mission Coordinator Agent
  const t6 = Date.now();
  demoRepository.updateAgentState("mission-coordinator", { status: "Working", currentTask: "Consolidating swarm plan" });
  const coordinator = await runMissionCoordinatorAgent({
    topIncidentCode: monitoring.highestRiskIncidentCode,
    shortages: inventoryOut.shortages,
    plannedMissionsCount: planning.proposals.length,
    avgRouteRisk: routing.avgRouteRisk,
    allowAi,
  });
  if (!coordinator.modelUsed.includes("deterministic")) usedGemini = true;
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "mission-coordinator",
      agent_name: "Mission Coordinator Agent",
      status: "Completed",
      model_used: coordinator.modelUsed,
      duration_ms: Math.max(14, Date.now() - t6),
      input_summary: { proposals: planning.proposals.length },
      output_summary: coordinator as unknown as Record<string, unknown>,
    })
  );
  demoRepository.addAgentLog({
    agent_id: "mission-coordinator",
    agent_name: "Mission Coordinator Agent",
    level: "success",
    message: coordinator.operationalPlanSummary,
    metadata: { confidence: coordinator.consensusConfidence },
  });

  // 7. Delivery Tracking Agent
  const t7 = Date.now();
  const tracking = await runDeliveryTrackingAgent({
    missions: store.missions,
    vehicles: store.vehicles,
  });
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "delivery-tracking",
      agent_name: "Delivery Tracking Agent",
      status: "Completed",
      model_used: "deterministic-telemetry",
      duration_ms: Math.max(6, Date.now() - t7),
      input_summary: { totalMissions: store.missions.length },
      output_summary: tracking as unknown as Record<string, unknown>,
    })
  );
  demoRepository.addAgentLog({
    agent_id: "delivery-tracking",
    agent_name: "Delivery Tracking Agent",
    level: "info",
    message: tracking.summary,
    metadata: { inTransit: tracking.inTransitCount },
  });

  // 8. Impact Analysis Agent
  const t8 = Date.now();
  const impact = await runImpactAnalysisAgent({
    missions: store.missions,
    shortages: inventoryOut.shortages,
    allowAi,
  });
  if (!impact.modelUsed.includes("deterministic")) usedGemini = true;
  steps.push(
    demoRepository.recordAgentRun({
      workflow_run_id: workflowRunId,
      agent_id: "impact-analysis",
      agent_name: "Impact Analysis Agent",
      status: "Completed",
      model_used: impact.modelUsed,
      duration_ms: Math.max(12, Date.now() - t8),
      input_summary: { completedMissions: impact.missionsCompleted },
      output_summary: impact as unknown as Record<string, unknown>,
    })
  );
  demoRepository.addAgentLog({
    agent_id: "impact-analysis",
    agent_name: "Impact Analysis Agent",
    level: "success",
    message: impact.executiveSummary,
    metadata: { peopleServed: impact.peopleServed },
  });

  demoRepository.addEvent({
    event_type: "SWARM_ORCHESTRATION_COMPLETE",
    severity: "success",
    source: "Mission Coordinator Agent",
    title: "8-Agent Swarm Orchestration Completed",
    description: coordinator.operationalPlanSummary,
    metadata: { workflowRunId, createdMissionsCount },
  });

  return {
    workflowRunId,
    startedAt,
    completedAt: new Date().toISOString(),
    aiMode: usedGemini ? "gemini" : "deterministic-fallback",
    steps,
    createdMissionsCount,
    summary: coordinator.operationalPlanSummary,
    recommendations: [
      ...coordinator.recommendations,
      ...impact.strategicRecommendations,
    ].slice(0, 5),
  };
}
