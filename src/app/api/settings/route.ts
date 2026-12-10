import { NextRequest } from "next/server";
import { demoRepository } from "@/lib/database/demo-repository";
import { repository } from "@/lib/database/repository";
import { isGeminiConfigured } from "@/lib/ai/gemini";
import { isSupabaseConfigured } from "@/lib/database/supabase";
import { settingsUpdateSchema } from "@/lib/validations/schemas";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = demoRepository.getRawStore();
  return okResponse({
    settings: store.settings,
    geminiConfigured: isGeminiConfigured(),
    supabaseConfigured: isSupabaseConfigured(),
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = settingsUpdateSchema.parse(body);
    const updated = await repository.updateSettings(parsed);
    return okResponse(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
