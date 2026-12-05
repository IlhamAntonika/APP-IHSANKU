jest.mock('../../services/api/httpClient', () => ({
  httpClient: {
    request: jest.fn(),
  },
}));

import AsyncStorage from '@react-native-async-storage/async-storage';
import { httpClient } from '../../services/api/httpClient';
import { SyncQueueItem } from '../../data/mockData';
import {
  generateIdempotencyKey,
  SYNC_QUEUE_STORAGE_KEY,
  SyncQueueManager,
} from '../../services/offline/syncQueueManager';
import { ApiError } from '../../types/api/common';

const mockedRequest = httpClient.request as jest.Mock;

const buildItem = (overrides: Partial<SyncQueueItem> = {}): SyncQueueItem => ({
  id: 'QUEUE-1',
  idempotencyKey: 'idem-QUEUE-1',
  module: 'Tahfidz',
  actionLabel: 'Setoran Tahfidz Santri',
  endpoint: '/api/v1/tahfidz',
  method: 'POST',
  payload: { student_id: 'STD-1', juz: 30 },
  createdAt: new Date().toISOString(),
  status: 'pending',
  ...overrides,
});

describe('services/offline/syncQueueManager', () => {
  beforeEach(async () => {
    mockedRequest.mockReset();
    await AsyncStorage.clear();
  });

  test('generateIdempotencyKey menghasilkan kunci unik berprefix', () => {
    const first = generateIdempotencyKey('tahfidz');
    const second = generateIdempotencyKey('tahfidz');
    expect(first).not.toBe(second);
    expect(first.startsWith('tahfidz-')).toBe(true);
  });

  test('saveQueue dan loadQueue mempertahankan antrean di AsyncStorage', async () => {
    const queue = [buildItem()];
    await SyncQueueManager.saveQueue(queue);

    const loaded = await SyncQueueManager.loadQueue();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('QUEUE-1');
    expect(await AsyncStorage.getItem(SYNC_QUEUE_STORAGE_KEY)).toContain('QUEUE-1');
  });

  test('flushQueue menandai item lama tanpa endpoint sebagai synced', async () => {
    const legacyItem = buildItem({ endpoint: undefined, method: undefined });
    const result = await SyncQueueManager.flushQueue([legacyItem]);

    expect(result.syncedCount).toBe(1);
    expect(result.updatedQueue[0].status).toBe('synced');
    expect(mockedRequest).not.toHaveBeenCalled();
  });

  test('flushQueue mengirim item pending dengan idempotency key', async () => {
    mockedRequest.mockResolvedValueOnce({ statusCode: 201, data: {} });
    const item = buildItem();
    const result = await SyncQueueManager.flushQueue([item]);

    expect(mockedRequest).toHaveBeenCalledWith('/api/v1/tahfidz', {
      method: 'POST',
      body: item.payload,
      idempotencyKey: 'idem-QUEUE-1',
      retryable: true,
    });
    expect(result.syncedCount).toBe(1);
    expect(result.updatedQueue[0].status).toBe('synced');
  });

  test('flushQueue mencatat konflik HTTP 409 beserta nilai lokal dan server', async () => {
    mockedRequest.mockRejectedValueOnce(
      new ApiError({
        message: 'Konflik data',
        statusCode: 409,
        code: 'CONFLICT',
        retryable: false,
        details: {
          conflictLocalValue: 'Lokal: 30 juz',
          conflictServerValue: 'Server: 29 juz',
        },
      })
    );

    const result = await SyncQueueManager.flushQueue([buildItem()]);

    expect(result.conflictCount).toBe(1);
    expect(result.updatedQueue[0].status).toBe('conflict');
    expect(result.updatedQueue[0].conflictLocalValue).toBe('Lokal: 30 juz');
    expect(result.updatedQueue[0].conflictServerValue).toBe('Server: 29 juz');
  });

  test('flushQueue menandai failed dan menambah retryCount saat error non-konflik', async () => {
    mockedRequest.mockRejectedValueOnce(new Error('Jaringan terputus'));

    const result = await SyncQueueManager.flushQueue([buildItem({ retryCount: 2 })]);

    expect(result.failedCount).toBe(1);
    expect(result.updatedQueue[0].status).toBe('failed');
    expect(result.updatedQueue[0].retryCount).toBe(3);
    expect(result.updatedQueue[0].lastError).toBe('Jaringan terputus');
  });

  test('flushQueue pada antrean kosong mengembalikan hasil nol tanpa request', async () => {
    const result = await SyncQueueManager.flushQueue([]);
    expect(result).toMatchObject({ syncedCount: 0, failedCount: 0, conflictCount: 0 });
    expect(mockedRequest).not.toHaveBeenCalled();
  });
});
