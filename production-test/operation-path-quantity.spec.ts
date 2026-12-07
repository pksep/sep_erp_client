import { beforeEach, describe, expect, it, vi } from 'vitest';
import { IzdType } from '@pksep/zod-shared';
import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';

const api = vi.hoisted(() => ({ children: vi.fn(), needs: vi.fn() }));

vi.mock('@/api/production-task', () => ({
  default: (): object => ({ fetchNeedsByProductionTask: api.needs })
}));
vi.mock('@/api/specification', () => ({
  default: (): object => ({ fetchGetFirstLevelChildren: api.children })
}));
vi.mock('@/stores/edizm', () => ({
  useEdizmStore: (): object => ({ getAllEdizm: vi.fn() })
}));
vi.mock('pinia', () => ({
  storeToRefs: (): object => ({ allEdizm: { value: [] } })
}));
vi.mock('@/utils', () => ({
  isAbortError: (): boolean => false,
  showMessage: vi.fn()
}));

const parent = {
  id: 10,
  production_ordered: 15,
  shipments_kolvo: 15,
  listCbed: [],
  listDetal: [],
  listPokDet: [],
  materialList: []
};

beforeEach((): void => {
  api.children
    .mockReset()
    .mockResolvedValue({ cbed: [], detal: [], material: [], pokDet: [] });
  api.needs.mockReset().mockResolvedValue(15);
});

describe('Количество и даты комплектации производственного пути', () => {
  it.each([
    ['cbed', 'cbeds', -1],
    ['cbed', 'cbeds', 0],
    ['cbed', 'cbeds', 92],
    ['detal', 'detals', -1],
    ['detal', 'detals', 0],
    ['detal', 'detals', 92]
  ] as const)(
    'подставляет срок родителя для %s только при дефиците позиции (%s, дефицит %s)',
    async (childType, tableKey, deficit): Promise<void> => {
      const requiredManufactureDate = '2026-11-20T08:00:00Z';
      api.children.mockResolvedValue({
        cbed: [],
        detal: [],
        material: [],
        pokDet: [],
        [childType]: [
          {
            id: 20,
            quantityPerAssembly: 2,
            needsByProductionTask: 8,
            deficitByProductionTask: deficit,
            freeQuantity: 8 + deficit,
            percentCompletion: deficit < 0 ? 88 : 100,
            // Дефицит других заказов не должен включать срок родителя этой позиции.
            totalDeficit: -10,
            calculatedCreateTime: null,
            calculateNeedsTime: null,
            productionDelay: null,
            requiredManufactureDate
          }
        ]
      });
      const table = useComplectationTable();
      expect(
        await table.initComplectationTable(IzdType.cbed, parent, 0, 4, 91)
      ).toBe(true);

      expect(table.state[tableKey][0]).toMatchObject({
        requiredTime: deficit < 0 ? requiredManufactureDate : null,
        calculatedTimePreapare: null,
        productionDelay: null,
        percent: deficit < 0 ? 88 : 100,
        freeCount: 8 + deficit,
        demandByPT: 8,
        deficitByPT: Math.min(deficit, 0)
      });
    }
  );

  it.each([
    ['cbed', 'cbeds', -1],
    ['cbed', 'cbeds', 0],
    ['cbed', 'cbeds', 5],
    ['detal', 'detals', -1],
    ['detal', 'detals', 0],
    ['detal', 'detals', 5]
  ] as const)(
    'сохраняет собственный срок %s и отсутствие даты без доступного срока (%s, дефицит %s)',
    async (childType, tableKey, deficit): Promise<void> => {
      const calculatedCreateTime = '2026-11-19T08:00:00Z';
      api.children.mockResolvedValue({
        cbed: [],
        detal: [],
        material: [],
        pokDet: [],
        [childType]: [
          {
            id: 20,
            deficitByProductionTask: deficit,
            calculatedCreateTime,
            requiredManufactureDate: '2026-11-20T08:00:00Z',
            calculateNeedsTime: '2026-11-19T09:00:00Z',
            productionDelay: -60
          },
          {
            id: 21,
            deficitByProductionTask: deficit,
            calculatedCreateTime: null,
            requiredManufactureDate: null
          }
        ]
      });
      const table = useComplectationTable();
      await table.initComplectationTable(IzdType.cbed, parent, 0, 4, 91);

      expect(table.state[tableKey][0]).toMatchObject({
        requiredTime: calculatedCreateTime,
        calculatedTimePreapare: '2026-11-19T09:00:00Z',
        productionDelay: -60
      });
      expect(table.state[tableKey][1].requiredTime).toBeNull();
    }
  );

  it.each([
    [4, 91],
    [15, null],
    [0, null]
  ])(
    'передаёт необходимое количество %s и ПЗ %s в единый серверный расчёт',
    async (quantity, productionTaskId): Promise<void> => {
      const table = useComplectationTable();
      await table.initComplectationTable(
        IzdType.cbed,
        parent,
        0,
        quantity,
        productionTaskId
      );

      expect(api.children).toHaveBeenCalledWith({
        itemId: 10,
        itemType: IzdType.cbed,
        requiredQuantity: quantity,
        ...(productionTaskId ? { productionTaskId } : {})
      });
    }
  );

  it('поздний ответ прежнего ПЗ не заменяет даты и потребность нового', async (): Promise<void> => {
    const table = useComplectationTable();
    let finishOld!: (response: object) => void;
    api.children.mockReturnValueOnce(
      new Promise(resolve => {
        finishOld = resolve;
      })
    );
    const old = table.initComplectationTable(IzdType.cbed, parent, 0, 4, 91);
    // Дожидаемся первого HTTP-запроса после загрузки единиц измерения и потребности.
    await vi.waitFor(() => expect(api.children).toHaveBeenCalledTimes(1));
    api.children.mockResolvedValueOnce({
      cbed: [],
      material: [],
      pokDet: [],
      detal: [
        {
          id: 20,
          quantityPerAssembly: 2,
          needsByProductionTask: 30,
          deficitByProductionTask: -30,
          calculateNeedsTime: '2026-11-10T08:30:00Z'
        }
      ]
    });
    expect(
      await table.initComplectationTable(IzdType.cbed, parent, 0, 15)
    ).toBe(true);
    finishOld({ cbed: [], detal: [], material: [], pokDet: [] });
    expect(await old).toBe(false);
    expect(table.state.detals[0]).toMatchObject({
      demandByPT: 30,
      calculatedTimePreapare: '2026-11-10T08:30:00Z'
    });
  });
});
