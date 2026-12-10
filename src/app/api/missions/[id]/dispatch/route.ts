import { NextRequest } from "next/server";
import { repository } from "@/lib/database/repository";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const result = await repository.dispatchMission(id);
    if (!result.ok) {
      return errorResponse(result.error, 400);
    }
    return okResponse(result.mission);
  } catch (err) {
    return handleApiError(err);
  }
}
