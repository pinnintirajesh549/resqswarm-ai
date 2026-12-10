import { demoRepository } from "@/lib/database/demo-repository";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const store = demoRepository.resetAll();
    return okResponse({
      reset: true,
      incidentsCount: store.incidents.length,
      missionsCount: store.missions.length,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
