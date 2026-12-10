import { NextRequest } from "next/server";
import { repository } from "@/lib/database/repository";
import { updateIncidentSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateIncidentSchema.parse(body);
    const updated = await repository.updateIncident(id, parsed);
    if (!updated) {
      return errorResponse("Incident not found", 404);
    }
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
