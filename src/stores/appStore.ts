import { create } from 'zustand';
import type { VehicleData, BackendMaintenanceItem, UserProfile, SurveyEntry } from '../types';
import { defaultVehicle, defaultProfile } from '../types';
import { authService } from '../services/auth';
import { vehicleService } from '../services/vehicles';
import { maintenanceService } from '../services/maintenance';

interface AppState {
  // auth
  authState: 'loading' | 'authenticated' | 'unauthenticated';

  // data
  profile: UserProfile;
  vehicles: VehicleData[];
  maintenanceItems: BackendMaintenanceItem[][];
  activeVehicleIndex: number;

  // onboarding scratch pad
  pendingVehicle: VehicleData;
  pendingSurvey: Record<string, SurveyEntry>;

  // actions
  setProfile: (p: UserProfile) => void;
  setActiveVehicleIndex: (i: number) => void;
  setPendingVehicle: (v: VehicleData) => void;
  setPendingSurvey: (s: Record<string, SurveyEntry>) => void;
  updateVehicle: (index: number, v: VehicleData) => void;
  updateMaintenanceItems: (index: number, items: BackendMaintenanceItem[]) => void;

  // async actions
  loadSession: () => Promise<'authenticated' | 'unauthenticated'>;
  finishVehicleSetup: () => Promise<void>;
  signOut: () => Promise<void>;
  resetPending: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  authState: 'loading',
  profile: defaultProfile(),
  vehicles: [],
  maintenanceItems: [],
  activeVehicleIndex: 0,
  pendingVehicle: defaultVehicle(),
  pendingSurvey: {},

  setProfile: (p) => set({ profile: p }),
  setActiveVehicleIndex: (i) => set({ activeVehicleIndex: i }),
  setPendingVehicle: (v) => set({ pendingVehicle: v }),
  setPendingSurvey: (s) => set({ pendingSurvey: s }),

  updateVehicle: (index, v) =>
    set((state) => {
      const list = [...state.vehicles];
      list[index] = v;
      return { vehicles: list };
    }),

  updateMaintenanceItems: (index, items) =>
    set((state) => {
      const list = [...state.maintenanceItems];
      list[index] = items;
      return { maintenanceItems: list };
    }),

  loadSession: async () => {
    const authenticated = await authService.isAuthenticated();
    if (!authenticated) {
      set({ authState: 'unauthenticated' });
      return 'unauthenticated';
    }

    try {
      const me = await authService.fetchMe();
      if (me) set({ profile: me });

      const vehicles = await vehicleService.fetchVehicles();
      const items = await Promise.all(
        vehicles.map((v) =>
          v.backendId != null
            ? maintenanceService.fetchItems(v.backendId)
            : Promise.resolve([] as BackendMaintenanceItem[]),
        ),
      );
      set({ vehicles, maintenanceItems: items });
    } catch {}

    set({ authState: 'authenticated' });
    return 'authenticated';
  },

  finishVehicleSetup: async () => {
    const { pendingVehicle, pendingSurvey, vehicles, maintenanceItems } = get();
    try {
      const saved = await vehicleService.createVehicle(pendingVehicle);
      let items: BackendMaintenanceItem[] = [];
      if (saved.backendId != null) {
        if (Object.keys(pendingSurvey).length > 0) {
          items = await maintenanceService.bulkSurvey(saved.backendId, pendingSurvey);
        } else {
          items = await maintenanceService.fetchItems(saved.backendId);
        }
      }
      set({
        vehicles: [...vehicles, saved],
        maintenanceItems: [...maintenanceItems, items],
        pendingVehicle: defaultVehicle(),
        pendingSurvey: {},
      });
    } catch {
      set({
        vehicles: [...vehicles, pendingVehicle],
        maintenanceItems: [...maintenanceItems, []],
        pendingVehicle: defaultVehicle(),
        pendingSurvey: {},
      });
    }
  },

  signOut: async () => {
    await authService.logout();
    set({
      authState: 'unauthenticated',
      profile: defaultProfile(),
      vehicles: [],
      maintenanceItems: [],
      activeVehicleIndex: 0,
      pendingVehicle: defaultVehicle(),
      pendingSurvey: {},
    });
  },

  resetPending: () =>
    set({ pendingVehicle: defaultVehicle(), pendingSurvey: {} }),
}));
