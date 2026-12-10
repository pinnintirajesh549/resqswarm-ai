import { NextRequest } from "next/server";
import { repository } from "@/lib/database/repository";
import { inventoryActionSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = inventoryActionSchema.parse(body);
    const result = await repository.mutateInventory(parsed);
    if (!result.ok) {
      return errorResponse(result.error, 400);
    }
    return okResponse(result.item);
  } catch (err) {
    return handleApiError(err);
  }
}
