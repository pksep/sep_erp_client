import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import useScladApi from '@/api/sclad';
import type {
  IScladAssemblyRequest,
  IScladAssemblyResponse,
  IScladNeedsByParentResponse,
  TScladRemainEntity
} from '@/api/interface/sclad.interface';
import type {
  IScladFlagsResponse,
  IScladMenuIndicatorsResponse
} from '@/stores/interfaces/sclad';
import {
  DtoNeedsByParentZodType,
  EntityTypes,
  GetRemainsDtoZodType,
  GetRevisionHistoryDtoZodType,
  IResponseRowsPagination,
  ModelRemain,
  ModelRevision
} from '@pksep/zod-shared';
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
    _remains: [],
    _remainsCount: 0,
    _revision: [],
    _revisionCount: 0,
    _menuIndicators: getStoredMenuIndicators() as IScladMenuIndicatorsResponse
  }),
  getters: {
    getRevisions: state => state._revision,
    getRevisionCount: state => state._revisionCount,
    getRemains: state => state._remains,
    getRemainsCount: state => state._remainsCount,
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

    /** Загружает остатки типа и сохраняет их в профильном store. */
    async fetchRemains(
      entityType: EntityTypes
    ): Promise<TScladRemainEntity[] | false> {
      // Сохраняем прежний маршрут и тип выбранного справочника.
      const result = await scladApi.fetchRemains(entityType);

      if (!result) return false;

      // Раскладываем ответ по тем же профильным хранилищам.
      const productStore = useProductStore();
      const cbedStore = useCbedStore();
      const materialStore = useMaterialStore();
      const detalStore = useDetalStore();

      if (entityType === EntityTypes.detal) detalStore.setDetalMutation(result);
      else if (entityType === EntityTypes.product)
        productStore.addAllProduct(result);
      else if (entityType === EntityTypes.cbed) cbedStore.addAllCbed(result);
      else if (entityType === EntityTypes.material)
        materialStore.pushAllMaterials(result);

      return result;
    },

    /** Загружает страницу остатков и обновляет локальную пагинацию. */
    async fetchRemainsPagination(
      dto: GetRemainsDtoZodType
    ): Promise<IResponseRowsPagination<ModelRemain> | null> {
      // API получает исходные фильтры и номер страницы.
      const result = await scladApi.fetchRemainsPagination(dto);

      if (!result) return null;

      // Первая страница заменяет список, следующие добавляются в конец.
      if (dto.page === 0) {
        this.setRemaimsPagination(result);
      } else {
        this.addRemaimsPagination(result);
      }

      return result;
    },

    /** Загружает страницу истории ревизии и сохраняет её в store. */
    async fetchHistoryRevision(
      data: GetRevisionHistoryDtoZodType
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
      // Передаём тот же DTO истории без изменения фильтров.
      const res = await scladApi.fetchHistoryRevision(data);

      if (!res) return false;

      // Сохраняем порядок замены и добавления страниц.
      if (data.page === 0) {
        this.setRevisionHistory(res);
      } else {
        this.addRevisionHistory(res);
      }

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

    /** Сбрасывает историю ревизии перед новой загрузкой. */
    clearRevision(): void {
      // Очищаем строки и счётчик одной операцией store.
      this._revisionCount = 0;
      this._revision = [];
    },

    /** Сбрасывает страницы складских остатков. */
    clearRemains(): void {
      // Новая пагинация начинается с пустого списка.
      this._remains = [];
      this._remainsCount = 0;
    },

    /** Добавляет очередную страницу остатков. */
    addRemaimsPagination(res: IResponseRowsPagination<ModelRemain>): void {
      // Сохраняем прежний расчёт счётчика для пустой страницы.
      this._remains = this._remains.concat(res.rows);
      this._remainsCount = res.rows.length ? res.count : 0;
    },

    /** Заменяет остатки первой страницей. */
    setRemaimsPagination(res: IResponseRowsPagination<ModelRemain>): void {
      // Полностью заменяем строки и счётчик.
      this._remains = res.rows;
      this._remainsCount = res.count;
    },

    /** Добавляет очередную страницу истории ревизии. */
    addRevisionHistory(res: IResponseRowsPagination<ModelRevision>): void {
      // Сохраняем прежний расчёт счётчика для пустой страницы.
      this._revision = this._revision.concat(res.rows);
      this._revisionCount = res.rows.length ? res.count : 0;
    },

    /** Заменяет историю ревизии первой страницей. */
    setRevisionHistory(res: IResponseRowsPagination<ModelRevision>): void {
      // Полностью заменяем строки и счётчик.
      this._revision = res.rows;
      this._revisionCount = res.count;
    },

    /** Сохраняет переданную страницу ревизии. */
    setRevision(new_revision: IResponseRowsPagination<ModelRevision>): void {
      // Сохраняем порядок строк и общее количество.
      this._revision = new_revision.rows;
      this._revisionCount = new_revision.count;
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
