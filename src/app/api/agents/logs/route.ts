import { demoRepository } from "@/lib/database/demo-repository";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = demoRepository.getRawStore();
    return okResponse({
      logs: store.agentLogs.slice(0, 80),
      runs: store.agentRuns.slice(0, 40),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
