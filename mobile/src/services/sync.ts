import { api } from './api';
import { getSyncQueue, clearSyncQueueItem, setSetting, getSetting } from '../db/operations';

export async function syncData(): Promise<{ success: boolean; applied: number; conflicts: number }> {
  try {
    const queue = await getSyncQueue();
    const changes = queue.map((item) => {
      const payload = JSON.parse(item.payload);
      return {
        entity: item.entity,
        id: item.entityId,
        version: payload.version || 1,
        updatedAt: payload.updatedAt || new Date().toISOString(),
        payload,
      };
    });

    let applied = 0;
    let conflicts = 0;

    if (changes.length > 0) {
      const pushResult = await api.syncPush(changes) as { applied: string[]; conflicts: unknown[] };
      applied = pushResult.applied?.length || 0;
      conflicts = pushResult.conflicts?.length || 0;

      for (const item of queue) {
        if (pushResult.applied?.includes(item.entityId)) {
          await clearSyncQueueItem(item.id);
        }
      }
    }

    const lastPull = await getSetting('lastSyncPull');
    const pullResult = await api.syncPull(lastPull || undefined) as {
      people: unknown[];
      debts: unknown[];
      payments: unknown[];
      serverTime: string;
    };

    await setSetting('lastSyncPull', pullResult.serverTime);
    await setSetting('lastSyncAt', new Date().toISOString());

    return { success: true, applied, conflicts };
  } catch {
    return { success: false, applied: 0, conflicts: 0 };
  }
}

export async function getLastSyncTime(): Promise<string | null> {
  return getSetting('lastSyncAt');
}
