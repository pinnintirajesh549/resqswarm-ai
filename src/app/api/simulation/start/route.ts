import { NextRequest } from "next/server";
import { demoRepository } from "@/lib/database/demo-repository";
import { simulationControlSchema } from "@/lib/validations/schemas";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    let rawBody: unknown = {};
    try {
      rawBody = await req.json();
    } catch {
      rawBody = {};
    }
    const parsed = simulationControlSchema.parse(rawBody);

    // Serverless-safe simulation stepping: client drives periodic ticks or single start+tick
    if (!parsed.tickOnly) {
      demoRepository.setSimulationRunning(true, parsed.speedMultiplier);
    }
    const step = demoRepository.stepSimulation(parsed.speedMultiplier);
    return okResponse(step);
  } catch (err) {
    return handleApiError(err);
  }
}
