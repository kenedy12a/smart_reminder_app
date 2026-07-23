import { create } from 'zustand';
import type { Debt, Person, DashboardData } from '../utils/types';
import * as db from '../db/operations';
import { syncData } from '../services/sync';

interface AppState {
  isOnline: boolean;
  pendingSync: number;
  dashboard: DashboardData | null;
  debts: Debt[];
  people: Person[];
  refreshDashboard: () => Promise<void>;
  refreshDebts: (filters?: { status?: string; direction?: string }) => Promise<void>;
  refreshPeople: () => Promise<void>;
  setOnline: (online: boolean) => void;
  triggerSync: () => Promise<void>;
}

export const useAppStore = create<AppState>((set) => ({
  isOnline: true,
  pendingSync: 0,
  dashboard: null,
  debts: [],
  people: [],

  refreshDashboard: async () => {
    const dashboard = await db.getDashboard();
    const pendingSync = await db.getPendingSyncCount();
    set({ dashboard, pendingSync });
  },

  refreshDebts: async (filters) => {
    const debts = await db.getDebts(filters);
    set({ debts });
  },

  refreshPeople: async () => {
    const people = await db.getPeople();
    set({ people });
  },

  setOnline: (online) => set({ isOnline: online }),

  triggerSync: async () => {
    const result = await syncData();
    const pendingSync = await db.getPendingSyncCount();
    set({ pendingSync, isOnline: result.success });
  },
}));
