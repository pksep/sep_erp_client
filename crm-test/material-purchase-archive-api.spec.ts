import { ClientError } from '@pksep/reqi';
import { beforeEach, expect, it, vi } from 'vitest';
import { archiveMaterialPurchaseRequests } from '@/api/material-purchase-requests';

const api = vi.hoisted(() => ({ patch: vi.fn() }));
vi.mock('@/utils/api/server-api', () => ({ default: api }));

beforeEach((): void => {
  api.patch.mockReset();
});

it('передаёт заявки пачками до 200 и возвращает подтверждённые обновления', async (): Promise<void> => {
  const ids = Array.from({ length: 201 }, (_, index) => index + 1);
  api.patch.mockResolvedValueOnce([1, 200]).mockResolvedValueOnce([201]);

  await expect(archiveMaterialPurchaseRequests(ids, true)).resolves.toEqual([
    1, 200, 201
  ]);
  expect(api.patch.mock.calls).toEqual([
    [
      '/material-purchase-requests/archive',
      { requestIds: ids.slice(0, 200), archived: true },
      { parsed: true }
    ],
    [
      '/material-purchase-requests/archive',
      { requestIds: [201], archived: true },
      { parsed: true }
    ]
  ]);
});

it('на старой версии API сохраняет частичный результат восстановления', async (): Promise<void> => {
  api.patch
    .mockRejectedValueOnce(new ClientError(404, 'Маршрут не найден'))
    .mockResolvedValueOnce({ id: 8, archived: false })
    .mockRejectedValueOnce(new ClientError(404, 'Заявка не найдена'));

  await expect(archiveMaterialPurchaseRequests([8, 9], false)).resolves.toEqual(
    [8]
  );
  expect(api.patch.mock.calls.map(([url]) => url)).toEqual([
    '/material-purchase-requests/archive',
    '/material-purchase-requests/8/archive',
    '/material-purchase-requests/9/archive'
  ]);
});
