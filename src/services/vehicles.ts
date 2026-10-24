import { api } from './api';
import type { VehicleData } from '../types';

function fromJson(j: Record<string, unknown>): VehicleData {
  const lastReadingDate =
    (j.last_reading_date as string | undefined) ?? new Date().toISOString();
  const lastOdometer = Number(j.last_odometer_reading ?? 0);
  const avgDailyKm = Number(j.avg_daily_km ?? 0);

  return {
    backendId: j.id as number,
    brand: j.make as string,
    model: j.model as string,
    year: j.year as number,
    plate: (j.plate as string | undefined) ?? '',
    nickname: (j.nickname as string | undefined) ?? '',
    currentKm: lastOdometer,
    weeklyKm: avgDailyKm * 7,
    lastCheckinDate: lastReadingDate,
    checkinHistory: [],
  };
}

export const vehicleService = {
  async fetchVehicles(): Promise<VehicleData[]> {
    const res = await api.get('/vehicles/');
    return (res.data as Record<string, unknown>[]).map(fromJson);
  },

  async createVehicle(v: VehicleData): Promise<VehicleData> {
    const res = await api.post('/vehicles/', {
      make: v.brand,
      model: v.model,
      year: v.year,
      plate: v.plate || null,
      nickname: v.nickname || null,
      base_km: v.currentKm,
      avg_daily_km: v.weeklyKm / 7,
      next_service_km: v.currentKm + (v.customOilIntervalKm ?? 5000),
    });
    return fromJson(res.data as Record<string, unknown>);
  },

  async checkin(vehicleId: number, odometer: number): Promise<void> {
    await api.post('/mileage/checkin', {
      vehicle_id: vehicleId,
      odometer_km: odometer,
    });
  },
};
