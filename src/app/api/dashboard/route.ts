import { repository } from "@/lib/database/repository";
import { okResponse, handleApiError } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await repository.getDashboardSnapshot();
    return okResponse(snapshot);
  } catch (err) {
    return handleApiError(err);
  }
}
