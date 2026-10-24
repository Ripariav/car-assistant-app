import { api } from './api';
import type { BackendMaintenanceItem, SurveyEntry } from '../types';
import { kMaintenanceItems } from '../types';

function fromJson(j: Record<string, unknown>): BackendMaintenanceItem {
  return {
    id: j.id as number,
    vehicleId: j.vehicle_id as number,
    name: j.name as string,
    emoji: j.emoji as string,
    intervalKm: j.interval_km as number | undefined,
    intervalDays: j.interval_days as number | undefined,
    lastKm: j.last_km != null ? Number(j.last_km) : undefined,
    lastDate: j.last_date as string | undefined,
    notes: j.notes as string | undefined,
    isCustom: j.is_custom as boolean,
    healthStatus: (j.health_status as BackendMaintenanceItem['healthStatus']) ?? 'unknown',
    kmUntilDue: j.km_until_due != null ? Number(j.km_until_due) : undefined,
    daysUntilDue: j.days_until_due as number | undefined,
  };
}

export const maintenanceService = {
  async fetchItems(vehicleId: number): Promise<BackendMaintenanceItem[]> {
    const res = await api.get('/maintenance/', { params: { vehicle_id: vehicleId } });
    return (res.data as Record<string, unknown>[]).map(fromJson);
  },

  async completeService(
    itemId: number,
    opts: { lastKm?: number; lastDate?: string },
  ): Promise<BackendMaintenanceItem> {
    const res = await api.post(`/maintenance/${itemId}/complete`, {
      ...(opts.lastKm != null ? { last_km: opts.lastKm } : {}),
      ...(opts.lastDate ? { last_date: opts.lastDate } : {}),
    });
    return fromJson(res.data as Record<string, unknown>);
  },

  async createCustomItem(params: {
    vehicleId: number;
    name: string;
    emoji: string;
    intervalKm?: number;
    intervalDays?: number;
    notes?: string;
  }): Promise<BackendMaintenanceItem> {
    const res = await api.post('/maintenance/', {
      vehicle_id: params.vehicleId,
      name: params.name,
      emoji: params.emoji,
      ...(params.intervalKm != null ? { interval_km: params.intervalKm } : {}),
      ...(params.intervalDays != null ? { interval_days: params.intervalDays } : {}),
      ...(params.notes ? { notes: params.notes } : {}),
    });
    return fromJson(res.data as Record<string, unknown>);
  },

  async bulkSurvey(
    vehicleId: number,
    survey: Record<string, SurveyEntry>,
  ): Promise<BackendMaintenanceItem[]> {
    const entries = Object.entries(survey)
      .filter(([, v]) => v.lastKm != null || v.lastDate != null)
      .map(([key, v]) => {
        const def = kMaintenanceItems.find((i) => i.id === key);
        return {
          item_name: def?.name ?? key,
          ...(v.lastKm != null ? { last_km: v.lastKm } : {}),
          ...(v.lastDate ? { last_date: v.lastDate } : {}),
        };
      });

    if (entries.length === 0) return this.fetchItems(vehicleId);

    await api.post('/maintenance/bulk-survey', { vehicle_id: vehicleId, entries });
    return this.fetchItems(vehicleId);
  },
};
