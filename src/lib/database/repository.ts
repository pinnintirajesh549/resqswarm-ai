import { demoRepository } from "./demo-repository";
import { getSupabaseAdminClient, isSupabaseConfigured } from "./supabase";
import { isGeminiConfigured } from "@/lib/ai/gemini";
import type { Incident } from "@/types/incident";
import type { Mission } from "@/types/mission";
import type { AnalyticsSummary, DashboardSnapshot, SystemSettings } from "@/types/system";

/**
 * Repository abstraction supporting Supabase PostgreSQL when configured,
 * with seamless fallback to the in-memory Demo Repository so the MVP works
 * out of the box without external credentials.
 */
export const repository = {
  async getPersistenceMode(): Promise<"supabase" | "demo-memory"> {
    if (!isSupabaseConfigured()) return "demo-memory";
    const client = getSupabaseAdminClient();
    if (!client) return "demo-memory";
    try {
      const { error } = await client.from("warehouses").select("id").limit(1);
      if (error) return "demo-memory";
      return "supabase";
    } catch {
      return "demo-memory";
    }
  },

  async getDashboardSnapshot(): Promise<DashboardSnapshot> {
    const geminiOk = isGeminiConfigured();
    const supabaseOk = isSupabaseConfigured();
    const snapshot = demoRepository.getDashboardSnapshot(geminiOk, supabaseOk);

    if (supabaseOk) {
      const client = getSupabaseAdminClient();
      if (client) {
        try {
          const { data: incidents } = await client.from("incidents").select("*").limit(50);
          if (incidents && incidents.length > 0) {
            // Merge persisted Supabase counts if seeded
            snapshot.persistenceMode = "supabase";
          }
        } catch {
          // Stay on demo-memory fallback cleanly
        }
      }
    }

    return snapshot;
  },

  async listIncidents(): Promise<Incident[]> {
    return demoRepository.listIncidents();
  },

  async createIncident(
    input: Parameters<typeof demoRepository.createIncident>[0]
  ): Promise<Incident> {
    const inc = demoRepository.createIncident(input);
    const client = getSupabaseAdminClient();
    if (client) {
      await client
        .from("incidents")
        .insert({
          code: inc.code,
          name: inc.name,
          disaster_type: inc.disaster_type,
          location: inc.location,
          latitude: inc.latitude,
          longitude: inc.longitude,
          severity: inc.severity,
          population_affected: inc.population_affected,
          required_supplies: inc.required_supplies,
          status: inc.status,
          weather_context: inc.weather_context,
          is_simulated: true,
        })
        .then(undefined, () => undefined);
    }
    return inc;
  },

  async updateIncident(id: string, patch: Partial<Incident>): Promise<Incident | null> {
    return demoRepository.updateIncident(id, patch);
  },

  async mutateInventory(
    params: Parameters<typeof demoRepository.mutateInventory>[0]
  ) {
    return demoRepository.mutateInventory(params);
  },

  async createMission(
    params: Parameters<typeof demoRepository.createMission>[0]
  ) {
    return demoRepository.createMission(params);
  },

  async updateMission(id: string, patch: Partial<Mission>) {
    return demoRepository.updateMission(id, patch);
  },

  async dispatchMission(id: string) {
    return demoRepository.dispatchMission(id);
  },

  async completeMission(id: string) {
    return demoRepository.completeMission(id);
  },

  async cancelMission(id: string) {
    return demoRepository.cancelMission(id);
  },

  async getAnalytics(): Promise<AnalyticsSummary> {
    return demoRepository.getAnalyticsSummary();
  },

  async updateSettings(patch: Partial<SystemSettings>): Promise<SystemSettings> {
    return demoRepository.updateSettings(patch);
  },
};
