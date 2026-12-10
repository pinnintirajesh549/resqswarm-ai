import { repository } from "@/lib/database/repository";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const summary = await repository.getAnalytics();
    return okResponse(summary);
  } catch (err) {
    return handleApiError(err);
  }
}
