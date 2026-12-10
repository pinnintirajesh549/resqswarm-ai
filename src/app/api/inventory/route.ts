import { demoRepository } from "@/lib/database/demo-repository";
import { computeShortageAlerts, enrichInventory } from "@/lib/logistics/allocation";
import { handleApiError, okResponse } from "@/lib/utils/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const store = demoRepository.getRawStore();
    const inventory = enrichInventory(store.inventory, store.warehouses);
    const shortages = computeShortageAlerts(store.incidents, inventory);
    return okResponse({
      warehouses: store.warehouses,
      inventory,
      shortages,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
