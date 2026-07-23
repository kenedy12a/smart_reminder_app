import { create } from 'zustand';
import type { LockType } from '../services/security';
import { getLockType, setLockType as saveLockType } from '../services/security';

interface SecurityState {
  lockType: LockType;
  isLocked: boolean;
  failedAttempts: number;
  lockoutUntil: number | null;
  initialize: () => Promise<void>;
  setLockType: (type: LockType) => Promise<void>;
  lock: () => void;
  unlock: () => void;
  incrementFailed: () => void;
  resetFailed: () => void;
}

export const useSecurityStore = create<SecurityState>((set, get) => ({
  lockType: 'none',
  isLocked: false,
  failedAttempts: 0,
  lockoutUntil: null,

  initialize: async () => {
    const lockType = await getLockType();
    set({ lockType, isLocked: lockType !== 'none' });
  },

  setLockType: async (type) => {
    await saveLockType(type);
    set({ lockType: type, isLocked: type !== 'none' });
  },

  lock: () => {
    const { lockType } = get();
    if (lockType !== 'none') set({ isLocked: true });
  },

  unlock: () => set({ isLocked: false, failedAttempts: 0, lockoutUntil: null }),

  incrementFailed: () => {
    const failed = get().failedAttempts + 1;
    if (failed >= 5) {
      set({ failedAttempts: failed, lockoutUntil: Date.now() + 30000 });
    } else {
      set({ failedAttempts: failed });
    }
  },

  resetFailed: () => set({ failedAttempts: 0, lockoutUntil: null }),
}));
