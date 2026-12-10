import { demoRepository } from "@/lib/database/demo-repository";
import { isGeminiConfigured } from "@/lib/ai/gemini";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = demoRepository.getRawStore();
    return okResponse({
      agents: store.agents,
      recentRuns: store.agentRuns.slice(0, 24),
      geminiConfigured: isGeminiConfigured(),
      aiMode: store.settings.aiMode,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
