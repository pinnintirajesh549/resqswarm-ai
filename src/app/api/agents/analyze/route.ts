import { NextRequest } from "next/server";
import { orchestrateSwarmWorkflow } from "@/lib/agents/orchestrator";
import { demoRepository } from "@/lib/database/demo-repository";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { analyzeIncidentSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`analyze:${ip}`, 20, 60_000);
    if (!rl.allowed) {
      return errorResponse(
        `Rate limit exceeded. Try again in ${rl.resetInSec}s.`,
        429
      );
    }

    const body = await req.json();
    const parsed = analyzeIncidentSchema.parse(body);
    const inc = demoRepository
      .listIncidents()
      .find((i) => i.id === parsed.incidentId);
    if (!inc) {
      return errorResponse("Incident not found", 404);
    }

    const result = await orchestrateSwarmWorkflow({
      incidentId: parsed.incidentId,
      autoCreateMissions: true,
    });
    return okResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}
