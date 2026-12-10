import { NextRequest } from "next/server";
import { repository } from "@/lib/database/repository";
import { createIncidentSchema } from "@/lib/validations/schemas";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const incidents = await repository.listIncidents();
    return okResponse(incidents);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createIncidentSchema.parse(body);
    const created = await repository.createIncident({
      ...parsed,
      required_supplies: parsed.required_supplies ?? {},
      weather_context: parsed.weather_context ?? {
        rainfall_mm_hr: 45,
        wind_kmh: 35,
      },
    });
    return okResponse(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
