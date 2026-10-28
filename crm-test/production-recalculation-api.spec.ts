import { beforeEach, expect, test, vi } from 'vitest';
import {
  fetchProductionRecalculationPending,
  fetchProductionRecalculationStatus
} from '@/api/production-recalculation';

const api = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/utils/api/server-api', () => ({ default: api }));

beforeEach(() => api.get.mockReset());

test('reads the durable status without caching and passes cancellation to the API', async () => {
  const signal = new AbortController().signal;
  const status = {
    pending: false,
    revision: '1000-2|0-0',
    lastActivityAt: 1000,
    checkedAt: 2000
  };
  api.get.mockResolvedValueOnce(status);

  await expect(fetchProductionRecalculationStatus(signal)).resolves.toEqual(
    status
  );
  expect(api.get).toHaveBeenCalledWith('/production-recalculation/status', {
    parsed: true,
    request: { signal, cache: 'no-store' }
  });
});

test.each([
  null,
  false,
  {},
  { pending: 'false', revision: 'v1', lastActivityAt: 0, checkedAt: 1000 },
  { pending: false, revision: '', lastActivityAt: 0, checkedAt: 1000 },
  { pending: false, revision: 'v1', lastActivityAt: -1, checkedAt: 1000 },
  { pending: false, revision: 'v1', lastActivityAt: NaN, checkedAt: 1000 },
  { pending: false, revision: 'v1', lastActivityAt: 1.2, checkedAt: 1000 },
  { pending: false, revision: 'v1', lastActivityAt: 0, checkedAt: Infinity },
  { pending: false, revision: 'v1', lastActivityAt: 0, checkedAt: '1000' }
])('rejects a malformed history snapshot %j', async response => {
  api.get.mockResolvedValueOnce(response);

  await expect(
    fetchProductionRecalculationStatus(new AbortController().signal)
  ).rejects.toThrow('Некорректный статус');
});

test.each([true, false])(
  'preserves the legacy boolean pending API: %s',
  async pending => {
    const signal = new AbortController().signal;
    api.get.mockResolvedValueOnce(pending);

    await expect(fetchProductionRecalculationPending(signal)).resolves.toBe(
      pending
    );
    expect(api.get).toHaveBeenCalledWith('/production-recalculation/pending', {
      parsed: true,
      request: { signal }
    });
  }
);
