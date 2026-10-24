export interface CheckinRecord {
  date: string; // ISO string
  km: number;
}

export interface VehicleData {
  backendId?: number;
  brand: string;
  model: string;
  year: number;
  plate: string;
  nickname: string;
  currentKm: number;
  weeklyKm: number;
  lastCheckinDate: string; // ISO string
  checkinHistory: CheckinRecord[];
  customOilIntervalKm?: number;
}

export function vehicleDisplayName(v: VehicleData): string {
  if (v.nickname) return v.nickname;
  const yearStr = v.year > 0 ? `${v.year} ` : '';
  return `${yearStr}${v.brand} ${v.model}`.trim();
}

export function vehicleEstimatedKm(v: VehicleData): number {
  const daysSince =
    (Date.now() - new Date(v.lastCheckinDate).getTime()) / (1000 * 60 * 60 * 24);
  return v.currentKm + (daysSince / 7) * v.weeklyKm;
}

export function vehicleDaysSinceCheckin(v: VehicleData): number {
  return Math.floor(
    (Date.now() - new Date(v.lastCheckinDate).getTime()) / (1000 * 60 * 60 * 24),
  );
}

export function vehicleKmAddedSinceCheckin(v: VehicleData): number {
  return Math.round((vehicleDaysSinceCheckin(v) / 7) * v.weeklyKm);
}

export const defaultVehicle = (): VehicleData => ({
  brand: '',
  model: '',
  year: 0,
  plate: '',
  nickname: '',
  currentKm: 0,
  weeklyKm: 200,
  lastCheckinDate: new Date().toISOString(),
  checkinHistory: [],
});

export type MaintenanceStatus = 'ok' | 'soon' | 'overdue' | 'unknown';

export interface BackendMaintenanceItem {
  id: number;
  vehicleId: number;
  name: string;
  emoji: string;
  intervalKm?: number;
  intervalDays?: number;
  lastKm?: number;
  lastDate?: string;
  notes?: string;
  isCustom: boolean;
  healthStatus: MaintenanceStatus;
  kmUntilDue?: number;
  daysUntilDue?: number;
}

export function itemProgress(item: BackendMaintenanceItem): number {
  if (item.healthStatus === 'unknown') return 1.0;
  let kmProg = 0;
  let dateProg = 0;
  if (item.intervalKm != null && item.kmUntilDue != null) {
    kmProg = Math.min(1, Math.max(0, 1 - item.kmUntilDue / item.intervalKm));
  }
  if (item.intervalDays != null && item.daysUntilDue != null) {
    dateProg = Math.min(1, Math.max(0, 1 - item.daysUntilDue / item.intervalDays));
  }
  return Math.max(kmProg, dateProg);
}

export function itemDisplayString(item: BackendMaintenanceItem): string {
  switch (item.healthStatus) {
    case 'unknown':
      return 'Sin datos registrados';
    case 'overdue':
      if (item.kmUntilDue != null && item.kmUntilDue < 0)
        return `${Math.abs(item.kmUntilDue).toFixed(0)} km vencido`;
      if (item.daysUntilDue != null && item.daysUntilDue < 0)
        return `${Math.abs(item.daysUntilDue)} días vencido`;
      return 'Vencido';
    default:
      if (item.kmUntilDue != null && item.kmUntilDue > 0)
        return `${item.kmUntilDue.toFixed(0)} km restantes`;
      if (item.daysUntilDue != null && item.daysUntilDue > 0)
        return `${item.daysUntilDue} días restantes`;
      return '—';
  }
}

export interface SurveyEntry {
  lastDate?: string; // ISO
  lastKm?: number;
}

export interface UserProfile {
  userId?: number;
  name: string;
  email: string;
  phone: string;
  photoUrl: string;
}

export function profileInitials(p: UserProfile): string {
  const parts = p.name.trim().split(/\s+/);
  if (!parts.length || !parts[0]) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const defaultProfile = (): UserProfile => ({
  name: '',
  email: '',
  phone: '',
  photoUrl: '',
});

export interface MaintenanceItemDef {
  id: string;
  name: string;
  icon: string;
  intervalKm: number;
  intervalDays: number;
}

export const kMaintenanceItems: MaintenanceItemDef[] = [
  { id: 'oil',          name: 'Aceite de motor',        icon: '🛢',  intervalKm: 5000,  intervalDays: 180 },
  { id: 'oilfilter',    name: 'Filtro de aceite',       icon: '🔩',  intervalKm: 5000,  intervalDays: 180 },
  { id: 'tires',        name: 'Rotación de llantas',    icon: '🔄',  intervalKm: 10000, intervalDays: 180 },
  { id: 'tirerep',      name: 'Cambio de llantas',      icon: '⚙️',  intervalKm: 40000, intervalDays: 1460 },
  { id: 'brakes',       name: 'Pastillas de freno',     icon: '🛑',  intervalKm: 30000, intervalDays: 730 },
  { id: 'airfilter',    name: 'Filtro de aire',         icon: '🌀',  intervalKm: 15000, intervalDays: 365 },
  { id: 'cabinfilter',  name: 'Filtro de cabina',       icon: '💨',  intervalKm: 20000, intervalDays: 365 },
  { id: 'coolant',      name: 'Cambio de refrigerante', icon: '💧',  intervalKm: 40000, intervalDays: 730 },
  { id: 'transmission', name: 'Aceite de transmisión',  icon: '⚙️',  intervalKm: 60000, intervalDays: 1095 },
  { id: 'sparkplugs',   name: 'Bujías',                 icon: '⚡',  intervalKm: 30000, intervalDays: 730 },
  { id: 'battery',      name: 'Revisión de batería',    icon: '🔋',  intervalKm: 0,     intervalDays: 730 },
  { id: 'timingbelt',   name: 'Correa de distribución', icon: '⏱️',  intervalKm: 80000, intervalDays: 1825 },
];

export const kCarBrands = [
  'Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes-Benz', 'Volkswagen',
  'Hyundai', 'Kia', 'Audi', 'Nissan', 'Mazda', 'Subaru',
  'Chevrolet', 'Peugeot', 'Renault', 'Otro',
];

export const kCarModels: Record<string, string[]> = {
  Toyota: ['Camry', 'Corolla', 'RAV4', 'Hilux', 'Prado', 'Yaris'],
  Honda: ['Civic', 'Accord', 'CR-V', 'HR-V', 'Jazz', 'Pilot'],
  BMW: ['3 Series', '5 Series', 'X3', 'X5', 'M3'],
  'Mercedes-Benz': ['C-Class', 'E-Class', 'GLE', 'A-Class', 'S-Class'],
  Hyundai: ['Tucson', 'Santa Fe', 'Elantra', 'i30', 'Creta'],
  Kia: ['Sportage', 'Sorento', 'Seltos', 'Stinger', 'Cerato'],
};

export function getModels(brand: string): string[] {
  return kCarModels[brand] ?? ['Modelo A', 'Modelo B', 'Modelo C'];
}
