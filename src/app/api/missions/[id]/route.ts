import { NextRequest } from "next/server";
import { repository } from "@/lib/database/repository";
import { updateMissionSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateMissionSchema.parse(body);
    const updated = await repository.updateMission(id, parsed);
    if (!updated) {
      return errorResponse("Mission not found or transition invalid", 404);
    }
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
