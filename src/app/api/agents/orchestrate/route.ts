import { NextRequest } from "next/server";
import { orchestrateSwarmWorkflow } from "@/lib/agents/orchestrator";
import { checkRateLimit } from "@/lib/utils/rate-limit";
import { orchestrateSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`orchestrate:${ip}`, 15, 60_000);
    if (!rl.allowed) {
      return errorResponse(
        `Rate limit exceeded. Try again in ${rl.resetInSec}s.`,
        429
      );
    }

    let rawBody: unknown = {};
    try {
      rawBody = await req.json();
    } catch {
      rawBody = {};
    }
    const parsed = orchestrateSchema.parse(rawBody);
    const result = await orchestrateSwarmWorkflow(parsed);
    return okResponse(result);
  } catch (err) {
    return handleApiError(err);
  }
}
