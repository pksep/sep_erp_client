import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { ActionEntityTypes } from '@pksep/zod-shared';
import Information from '@/components/Assembly/Information.vue';

const api = vi.hoisted(() => ({ percent: vi.fn() }));

vi.mock('@/stores/production-task', () => ({
  useProductionTaskStore: (): object => ({
    fetchCalculatePercentByProductionTask: api.percent
  })
}));
vi.mock('@/api/production-task', () => ({ default: (): object => ({}) }));
vi.mock('@/extensions/use-catalog-entity-permissions', () => ({
  useCatalogEntityPermissions: (): object => ({
    canViewCatalogEntity: (): boolean => true,
    getCatalogEntityViewPermission: (): string => ''
  })
}));

enableAutoUnmount(afterEach);

/** Монтирует настоящую шапку производственного пути с управляемым ответом процента. */
const mountHeader = (
  entityType: ActionEntityTypes = ActionEntityTypes.cbed
): ReturnType<typeof mount> =>
  mount(Information, {
    props: { entity: { id: 2826, name: 'Балка траверсы' }, entityType },
    global: {
      directives: { 'permission-disabled': {} },
      stubs: {
        MediaSlider: true,
        ModalDetal: true,
        ModalCbed: true,
        ModalProduct: true,
        ModalShipments: true,
        ModalWorker: true,
        ModalHistoryAction: true
      }
    }
  });

beforeEach((): void => {
  api.percent.mockReset();
});

describe('Обновление готовности в шапке производственного пути', (): void => {
  it.each([ActionEntityTypes.cbed, ActionEntityTypes.detal])(
    'перечитывает процент после обновления той же сущности: %s',
    async (entityType): Promise<void> => {
      api.percent.mockResolvedValueOnce(0).mockResolvedValueOnce(44);
      const wrapper = mountHeader(entityType);
      await flushPromises();
      const cell =
        '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]';
      expect(wrapper.get(cell).text()).toBe('0%');

      // Родительские модалки заменяют entity после запроса по кнопке «Обновить».
      await wrapper.setProps({ entity: { id: 2826, name: 'Балка траверсы' } });
      await flushPromises();
      expect(api.percent).toHaveBeenCalledTimes(2);
      expect(wrapper.get(cell).text()).toBe('44%');
    }
  );

  it('не заменяет свежий процент запоздавшим ответом предыдущего запроса', async (): Promise<void> => {
    let finishFirst!: (percent: number) => void;
    api.percent.mockReturnValueOnce(
      new Promise<number>(resolve => {
        finishFirst = resolve;
      })
    );
    api.percent.mockResolvedValueOnce(44);
    const wrapper = mountHeader();
    await wrapper.setProps({ entity: { id: 2826, name: 'Обновлённая балка' } });
    await flushPromises();
    const cell =
      '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]';
    expect(wrapper.get(cell).text()).toBe('44%');

    finishFirst(0);
    await flushPromises();
    expect(wrapper.get(cell).text()).toBe('44%');
  });
});
