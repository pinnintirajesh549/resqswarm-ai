import { isGeminiConfigured } from "@/lib/ai/gemini";
import { isSupabaseConfigured } from "@/lib/database/supabase";
import { repository } from "@/lib/database/repository";
import { okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  const persistenceMode = await repository.getPersistenceMode();
  return okResponse({
    status: "OPERATIONAL",
    timestamp: new Date().toISOString(),
    geminiConfigured: isGeminiConfigured(),
    supabaseConfigured: isSupabaseConfigured(),
    persistenceMode,
    region: "Vijayawada, Andhra Pradesh, India [Simulated]",
  });
}
