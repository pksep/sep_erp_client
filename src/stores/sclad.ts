import useScladApi from '@/api/sclad';
import type {
  IScladAssemblyRequest,
  IScladAssemblyResponse,
  IScladNeedsByParentResponse
} from '@/api/interface/sclad.interface';
import type {
  IScladFlagsResponse,
  IScladMenuIndicatorsResponse
} from '@/stores/interfaces/sclad';
import { DtoNeedsByParentZodType } from '@pksep/zod-shared';
import { defineStore } from 'pinia';

const scladApi = useScladApi();

const SCLAD_MENU_INDICATORS_STORAGE_KEY = 'sclad-menu-indicators';

/** Преобразует серверные флаги в группы индикаторов меню. */
const mapScladFlagsToMenuIndicators = (
  flags: IScladFlagsResponse
): IScladMenuIndicatorsResponse => {
  // Сохраняем прежнее соответствие серверных флагов и пунктов меню.
  return {
    deficits: {
      deficitProduction: flags.productDeficit,
      deficitAssemblies: flags.cbedDeficit,
      deficitParts: flags.detalDeficit,
      deficitMaterials: flags.materialDeficit
    },
    orders: {
      suppliers: flags.deliveries,
      transit: false,
      warehouseReceipts: false,
      stockOrderMetalworking: flags.metaloworking,
      stockOrderAssembly: flags.assembleSclad
    },
    complectation: {
      metalworkingComplectation: false,
      assemblyComplectationToPlan: false,
      completedSets: false,
      productComplectationToPlan: false
    },
    shipments: {
      warehouseConsumption: false,
      shippingTasks: flags.shipments,
      ordersShipped: false
    },
    onlineBoards: {
      warehouseBoard: false,
      productionBoard: false
    },
    analysis: {
      balances: false,
      revision: false,
      movement: false,
      racks: false,
      actionsHistory: false
    }
  };
};

/** Читает сохранённые индикаторы меню склада. */
const getStoredMenuIndicators = (): IScladMenuIndicatorsResponse => {
  // Используем прежний ключ локального хранилища.
  const storedMenuIndicators = localStorage.getItem(
    SCLAD_MENU_INDICATORS_STORAGE_KEY
  );

  if (!storedMenuIndicators) {
    return {};
  }

  // Повреждённое сохранённое значение удаляем как и раньше.
  try {
    return JSON.parse(storedMenuIndicators);
  } catch {
    localStorage.removeItem(SCLAD_MENU_INDICATORS_STORAGE_KEY);
    return {};
  }
};

export const useScladStore = defineStore('sclad', {
  state: () => ({
    _menuIndicators: getStoredMenuIndicators() as IScladMenuIndicatorsResponse
  }),
  getters: {
    getMenuIndicators: state => state._menuIndicators
  },
  actions: {
    /** Загружает состав сборки для комплектации на план. */
    async fetchComplitAssembly(
      data: IScladAssemblyRequest
    ): Promise<IScladAssemblyResponse> {
      // Возвращаем состав без изменения списков других хранилищ.
      const res = await scladApi.fetchComplitAssembly(data);

      return res;
    },
    /**
     * Потребность по родителю
     * @param {*} data: {
     *    type: string; cbed | detal
     *    id: number;
     *    parent_id: number;
     *    parent_type: cbed | detal
     * }
     * @returns
     */
    async fetchNeedsByParent(
      data: DtoNeedsByParentZodType
    ): Promise<IScladNeedsByParentResponse> {
      // Потребность рассчитывает существующий серверный сценарий.
      const res = await scladApi.fetchNeedsByParent(data);

      return res;
    },

    /**
     * Загружает индикаторы подсветки меню склада.
     */
    async fetchMenuIndicators(): Promise<IScladMenuIndicatorsResponse> {
      const { fetchMenuIndicators: fetchMenuIndicatorsFromApi } = useScladApi();

      try {
        const result = await fetchMenuIndicatorsFromApi();
        this.setMenuIndicators(
          result ? mapScladFlagsToMenuIndicators(result) : {}
        );

        return this._menuIndicators;
      } catch {
        this.setMenuIndicators({});
        return this._menuIndicators;
      }
    },

    /** Сохраняет индикаторы склада в store и localStorage. */
    setMenuIndicators(menuIndicators: IScladMenuIndicatorsResponse): void {
      // Копируем группы и обновляем прежний ключ хранилища.
      this._menuIndicators = { ...menuIndicators };
      localStorage.setItem(
        SCLAD_MENU_INDICATORS_STORAGE_KEY,
        JSON.stringify(this._menuIndicators)
      );
    }
  }
});
