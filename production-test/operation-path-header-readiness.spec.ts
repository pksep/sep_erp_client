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
  it.each([
    ActionEntityTypes.cbed,
    ActionEntityTypes.product,
    ActionEntityTypes.detal
  ])(
    'пересчитывает готовность при выборе ПЗ и возврате к общей потребности: %s',
    async (entityType): Promise<void> => {
      api.percent
        .mockResolvedValueOnce(38)
        .mockResolvedValueOnce(64)
        .mockResolvedValueOnce(57)
        .mockResolvedValueOnce(38);
      const wrapper = mountHeader(entityType);
      const cell =
        '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]';
      await flushPromises();
      expect(wrapper.get(cell).text()).toBe('38%');

      // Сущность остаётся прежней: запрос должен зависеть от выбора ПЗ.
      await wrapper.setProps({
        productionTaskId: 9671,
        productionTaskQuantity: 4
      });
      await flushPromises();
      expect(api.percent).toHaveBeenLastCalledWith(
        { id: 2826, productionType: entityType },
        9671,
        undefined
      );
      expect(wrapper.get(cell).text()).toBe('64%');

      await wrapper.setProps({
        productionTaskId: 9670,
        productionTaskQuantity: 6
      });
      await flushPromises();
      expect(api.percent).toHaveBeenLastCalledWith(
        { id: 2826, productionType: entityType },
        9670,
        undefined
      );
      expect(wrapper.get(cell).text()).toBe('57%');

      await wrapper.setProps({
        productionTaskId: null,
        productionTaskQuantity: null
      });
      await flushPromises();
      expect(api.percent).toHaveBeenLastCalledWith(
        { id: 2826, productionType: entityType },
        null,
        undefined
      );
      expect(wrapper.get(cell).text()).toBe('38%');
    }
  );

  it.each([
    ActionEntityTypes.cbed,
    ActionEntityTypes.product,
    ActionEntityTypes.detal
  ])(
    'рассчитывает процент на показанное необходимое количество: %s',
    async (entityType): Promise<void> => {
      api.percent.mockImplementation(
        (
          _request: object,
          _taskId: number | null,
          quantity?: number
        ): Promise<number> =>
          Promise.resolve(quantity === 500 ? 37 : quantity === 250 ? 74 : 53)
      );
      const wrapper = mountHeader(entityType);
      await wrapper.setProps({
        productionTaskId: 612,
        productionTaskQuantity: 350,
        requiredQuantity: 350
      });
      await flushPromises();
      const cell =
        '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]';
      expect(wrapper.get(cell).text()).toBe('53%');

      // Общий режим использует показанные 500 шт., а не сумму позиций ПЗ (350).
      await wrapper.setProps({
        productionTaskId: null,
        productionTaskQuantity: null,
        requiredQuantity: 500
      });
      await flushPromises();
      expect(api.percent).toHaveBeenLastCalledWith(
        { id: 2826, productionType: entityType },
        null,
        500
      );
      expect(wrapper.get(cell).text()).toBe('37%');

      // Одного изменения количества достаточно для повторного расчёта.
      await wrapper.setProps({ requiredQuantity: 250 });
      await flushPromises();
      expect(api.percent).toHaveBeenLastCalledWith(
        { id: 2826, productionType: entityType },
        null,
        250
      );
      expect(wrapper.get(cell).text()).toBe('74%');
    }
  );

  it('не подменяет неизвестное количество ПЗ общим процентом', async (): Promise<void> => {
    api.percent.mockResolvedValue(53);
    const wrapper = mountHeader();
    await flushPromises();
    api.percent.mockClear();
    await wrapper.setProps({ productionTaskId: 612, requiredQuantity: null });
    await flushPromises();
    expect(api.percent).not.toHaveBeenCalled();
    expect(
      wrapper
        .get(
          '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]'
        )
        .text()
    ).toBe('—');

    await wrapper.setProps({ requiredQuantity: 350 });
    await flushPromises();
    expect(api.percent).toHaveBeenLastCalledWith(
      { id: 2826, productionType: ActionEntityTypes.cbed },
      612,
      350
    );
  });

  it('перечитывает процент после изменения количества того же ПЗ', async (): Promise<void> => {
    api.percent
      .mockResolvedValueOnce(38)
      .mockResolvedValueOnce(64)
      .mockResolvedValueOnce(57);
    const wrapper = mountHeader();
    await flushPromises();
    await wrapper.setProps({
      productionTaskId: 9671,
      productionTaskQuantity: 4
    });
    await flushPromises();
    await wrapper.setProps({ productionTaskQuantity: 6 });
    await flushPromises();
    expect(api.percent).toHaveBeenCalledTimes(3);
    expect(
      wrapper
        .get(
          '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]'
        )
        .text()
    ).toBe('57%');
  });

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

  it('не применяет поздний ответ после переключения ПЗ', async (): Promise<void> => {
    let finishFirst!: (percent: number) => void;
    api.percent.mockReturnValueOnce(
      new Promise<number>(resolve => {
        finishFirst = resolve;
      })
    );
    api.percent.mockResolvedValueOnce(57);
    const wrapper = mountHeader();
    await wrapper.setProps({
      productionTaskId: 9670,
      productionTaskQuantity: 6
    });
    await flushPromises();
    const cell =
      '[data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"]';
    expect(wrapper.get(cell).text()).toBe('57%');

    finishFirst(38);
    await flushPromises();
    expect(wrapper.get(cell).text()).toBe('57%');
  });
});
