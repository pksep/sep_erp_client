import Req, { Reqi } from '@/utils/req';
import { defineStore } from 'pinia';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useMaterialStore } from '@/stores/material';
import { useDetalStore } from '@/stores/detal';
import useScladApi from '@/api/sclad';
import type {
  IScladFlagsResponse,
  IScladMenuIndicatorsResponse
} from '@/stores/interfaces/sclad';
import {
  ModelRevision,
  IResponseRowsPagination,
  GetRemainsDtoZodType,
  EntityTypes,
  DtoNeedsByParentZodType,
  GetRevisionHistoryDtoZodType,
  ModelRemain
} from '@pksep/zod-shared';

const SCLAD_MENU_INDICATORS_STORAGE_KEY = 'sclad-menu-indicators';
const mapScladFlagsToMenuIndicators = (
  flags: IScladFlagsResponse
): IScladMenuIndicatorsResponse => {
  return {
    deficits: {
      deficitProduction: flags.productDeficit,
      deficitAssemblies: flags.cbedDeficit,
      deficitParts: flags.detalDeficit,
      deficitMaterials: flags.materialDeficit
    },
    orders: {
      suppliers: false,
      transit: false,
      warehouseReceipts: flags.deliveries,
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

const getStoredMenuIndicators = (): IScladMenuIndicatorsResponse => {
  const storedMenuIndicators = localStorage.getItem(
    SCLAD_MENU_INDICATORS_STORAGE_KEY
  );

  if (!storedMenuIndicators) {
    return {};
  }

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
    async fetchComplitAssembly(data) {
      const res = await Req(`api/sclad/complitass/${data.id}/${data.type_izd}`);

      return res;
    },
    async fetchRemains(entityType: EntityTypes) {
      const result = await Reqi(`api/sclad/remains/${entityType}`);
      if (!result) return false;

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
    async fetchRemainsPagination(
      dto: GetRemainsDtoZodType
    ): Promise<IResponseRowsPagination<ModelRemain> | null> {
      const result = await Reqi(`api/sclad/remains`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dto)
      });

      if (!result) return null;
      if (dto.page === 0) {
        this.setRemaimsPagination(result);
      } else {
        this.addRemaimsPagination(result);
      }
      return result;
    },
    async fetchHistoryRevision(
      data: GetRevisionHistoryDtoZodType
    ): Promise<IResponseRowsPagination<ModelRevision> | false> {
      const res = await Req(`api/sclad/revision/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (!res) return false;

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
    async fetchNeedsByParent(data: DtoNeedsByParentZodType) {
      const res = await Reqi(`api/sclad/needs_by_parent/`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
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

    clearRevision() {
      this._revisionCount = 0;
      this._revision = [];
    },
    clearRemains() {
      this._remains = [];
      this._remainsCount = 0;
    },
    addRemaimsPagination(res) {
      this._remains = this._remains.concat(res.rows);
      this._remainsCount = res.rows.length ? res.count : 0;
    },
    setRemaimsPagination(res) {
      this._remains = res.rows;
      this._remainsCount = res.count;
    },
    addRevisionHistory(res) {
      this._revision = this._revision.concat(res.rows);
      this._revisionCount = res.rows.length ? res.count : 0;
    },
    setRevisionHistory(res) {
      this._revision = res.rows;
      this._revisionCount = res.count;
    },
    setRevision(new_revision) {
      this._revision = new_revision.rows;
      this._revisionCount = new_revision.count;
    },
    setMenuIndicators(menuIndicators: IScladMenuIndicatorsResponse): void {
      this._menuIndicators = { ...menuIndicators };
      localStorage.setItem(
        SCLAD_MENU_INDICATORS_STORAGE_KEY,
        JSON.stringify(this._menuIndicators)
      );
    }
  }
});
