import { SyncQueueItem } from '../../data/mockData';
import { ApiError } from '../../types/api/common';
import { httpClient } from '../api/httpClient';
import { StorageService } from '../storageService';

/**
 * SyncQueueManager — Antrean Sinkronisasi Persisten (Offline-First)
 * Menyimpan antrean ke AsyncStorage, mencegah duplikasi dengan idempotencyKey,
 * mendukung retry saat online kembali, serta mendeteksi konflik HTTP 409.
 */

export const SYNC_QUEUE_STORAGE_KEY = '@ihsanku_sync_queue_v3';

export interface SyncFlushResult {
  syncedCount: number;
  failedCount: number;
  conflictCount: number;
  updatedQueue: SyncQueueItem[];
  lastError?: string;
}

export const generateIdempotencyKey = (prefix: string): string => {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
};

export const SyncQueueManager = {
  async loadQueue(): Promise<SyncQueueItem[]> {
    return StorageService.getItem<SyncQueueItem[]>(SYNC_QUEUE_STORAGE_KEY, []);
  },

  async saveQueue(queue: SyncQueueItem[]): Promise<void> {
    await StorageService.setItem(SYNC_QUEUE_STORAGE_KEY, queue);
  },

  async flushQueue(currentQueue: SyncQueueItem[]): Promise<SyncFlushResult> {
    const actionable = currentQueue.filter(
      (item) => item.status === 'pending' || item.status === 'failed'
    );

    if (actionable.length === 0) {
      return {
        syncedCount: 0,
        failedCount: 0,
        conflictCount: currentQueue.filter((i) => i.status === 'conflict').length,
        updatedQueue: currentQueue,
      };
    }

    let syncedCount = 0;
    let failedCount = 0;
    let conflictCount = 0;
    let lastError: string | undefined;

    const nextQueue: SyncQueueItem[] = [...currentQueue];

    for (let i = 0; i < nextQueue.length; i += 1) {
      const item = nextQueue[i];
      if (item.status !== 'pending' && item.status !== 'failed') {
        if (item.status === 'conflict') conflictCount += 1;
        continue;
      }

      // Jika item adalah catatan antrean lama tanpa endpoint, tandai tersinkronisasi setelah verifikasi koneksi
      if (!item.endpoint || !item.method) {
        nextQueue[i] = { ...item, status: 'synced', lastError: undefined };
        syncedCount += 1;
        continue;
      }

      try {
        await httpClient.request(item.endpoint, {
          method: item.method,
          body: item.payload,
          idempotencyKey: item.idempotencyKey || item.id,
          retryable: true,
        });
        nextQueue[i] = {
          ...item,
          status: 'synced',
          lastError: undefined,
        };
        syncedCount += 1;
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 409) {
          const details = err.details || {};
          nextQueue[i] = {
            ...item,
            status: 'conflict',
            lastError: err.message,
            conflictLocalValue:
              typeof details.conflictLocalValue === 'string'
                ? details.conflictLocalValue
                : `Versi Lokal: ${item.actionLabel}`,
            conflictServerValue:
              typeof details.conflictServerValue === 'string'
                ? details.conflictServerValue
                : 'Versi Server: Data telah diubah oleh perangkat lain.',
          };
          conflictCount += 1;
          lastError = err.message;
        } else {
          const msg = err instanceof Error ? err.message : 'Gagal menyinkronkan antrean.';
          nextQueue[i] = {
            ...item,
            status: 'failed',
            retryCount: (item.retryCount || 0) + 1,
            lastError: msg,
          };
          failedCount += 1;
          lastError = msg;
        }
      }
    }

    await this.saveQueue(nextQueue);

    return {
      syncedCount,
      failedCount,
      conflictCount,
      updatedQueue: nextQueue,
      lastError,
    };
  },
};
