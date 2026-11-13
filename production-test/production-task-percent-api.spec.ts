import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { IzdType } from '@pksep/zod-shared';
import { useProductionTaskStore } from '@/stores/production-task';

const api = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@/utils/api/server-api', () => ({
  default: { get: api.get }
}));

beforeEach((): void => {
  setActivePinia(createPinia());
  api.get.mockReset().mockResolvedValue(64);
});

describe.each([IzdType.cbed, IzdType.product, IzdType.detal])(
  'Контекст ПЗ в запросе готовности: %s',
  productionType => {
    it.each([
      [9671, undefined, '?productionTaskId=9671'],
      [9670, undefined, '?productionTaskId=9670'],
      [null, undefined, ''],
      [undefined, undefined, ''],
      [612, 350, '?productionTaskId=612&requiredQuantity=350'],
      [null, 500, '?requiredQuantity=500'],
      [null, 0, '?requiredQuantity=0'],
      [null, 0.5, '?requiredQuantity=0.5']
    ] as const)(
      'передаёт ПЗ %s и количество %s через store и API',
      async (productionTaskId, requiredQuantity, query): Promise<void> => {
        const store = useProductionTaskStore();

        expect(
          await store.fetchCalculatePercentByProductionTask(
            { id: 66, productionType },
            productionTaskId,
            requiredQuantity
          )
        ).toBe(64);
        expect(api.get).toHaveBeenCalledTimes(1);
        expect(api.get).toHaveBeenCalledWith(
          `/production-task/percent/${productionType}/66${query}`,
          { parsed: true }
        );
      }
    );
  }
);
