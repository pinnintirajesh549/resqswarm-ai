import { demoRepository } from "@/lib/database/demo-repository";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const simulation = demoRepository.setSimulationRunning(false);
    return okResponse({ simulation });
  } catch (err) {
    return handleApiError(err);
  }
}
