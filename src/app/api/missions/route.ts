import { NextRequest } from "next/server";
import { demoRepository } from "@/lib/database/demo-repository";
import { repository } from "@/lib/database/repository";
import { createMissionSchema } from "@/lib/validations/schemas";
import { errorResponse, handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = demoRepository.getRawStore();
    return okResponse({
      missions: store.missions,
      vehicles: store.vehicles,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createMissionSchema.parse(body);
    const result = await repository.createMission(parsed);
    if (!result.ok) {
      return errorResponse(result.error, 400);
    }
    return okResponse(result.mission, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
