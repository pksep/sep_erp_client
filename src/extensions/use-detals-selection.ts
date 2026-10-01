import { reactive } from 'vue';
import {
  EntityTypes,
  ModuleInclude,
  type ModelDetal,
  type ModelCbed,
  type ModelProduct
} from '@pksep/zod-shared';
import type {
  IDetalsSelectionState,
  IUseDetalsSelectionOptions,
  IUseDetalsSelectionResult
} from '@/extensions/interface/use-detals-selection';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';

/** Управляет выбором изделия, сборки и детали и их дочерними таблицами. */
export const useDetalsSelection = (
  selectedType?: EntityTypes[],
  options: IUseDetalsSelectionOptions = {}
): IUseDetalsSelectionResult => {
  const detalStore = useDetalStore();
  const cbedStore = useCbedStore();
  const productStore = useProductStore();

  const state = reactive<IDetalsSelectionState>({
    status: {
      product: null,
      cbed: null,
      detal: null
    },
    isDisabled: true,
    selected: null,
    oneProductListDetal: [],
    oneProductListCbed: [],
    parametrs: {
      cbed: null,
      detal: null,
      product: null
    },
    showModal: {
      cbed: false,
      product: false,
      detal: false
    }
  });

  /** Выбирает деталь и обновляет связанные статусы таблиц. */
  const setDetals = async (detal: ModelDetal): Promise<void> => {
    // Повторный выбор снимает выделение без дополнительной загрузки.
    if (state.selected && state.selected?.id === detal.id) {
      if (
        state.status.product === 'passive' &&
        state.status.cbed !== 'passive'
      ) {
        state.status.product = 'active';
      }
      if (state.status.cbed === 'passive') {
        state.status.cbed = 'active';
      }
      state.status.detal = null;
      state.selected = null;
      state.isDisabled = true;
      return;
    }

    // Страница базы использует загруженную строку; модальные окна сохраняют запрос.
    const res = options.useLoadedRows
      ? detal
      : await detalStore.getOneDetal({
          id: detal.id,
          modelsInclude: [ModuleInclude.material, ModuleInclude.document]
        });
    if (!res) return;

    // Запись в store нужна только прежнему сценарию с полной моделью.
    if (!options.useLoadedRows) detalStore.addOneSelectDetal(res);

    // Страница использует тип и id строки для действий над деталью.
    state.selected = { ...detal, type: EntityTypes.detal };

    if (state.status.cbed === 'active') {
      state.status.cbed = 'passive';
    }
    state.status.detal = 'active';
    state.isDisabled = false;
  };

  /** Выбирает сборку и передаёт её детали в соседнюю таблицу. */
  const setCbed = async (cbed: ModelCbed): Promise<void | false> => {
    if (state.status.cbed !== null) {
      state.status.cbed = 'passive';
    }

    if (
      (state.selected && state.selected?.id === cbed.id) ||
      state.status.cbed === 'active'
    ) {
      detalStore.clearFilterDetalByProduct();
      state.status.cbed = null;
      state.status.detal = null;
      state.oneProductListDetal = [];
      state.selected = null;
      state.isDisabled = true;
      return;
    }

    // Страница базы использует загруженную строку; модальные окна сохраняют запрос.
    const res = options.useLoadedRows
      ? cbed
      : await cbedStore.getOneCbEdById({ id: cbed.id });
    if (!res) return false;

    // Полная модель сохраняется в store только в прежнем режиме модальных окон.
    if (!options.useLoadedRows) cbedStore.setOneCbed(res);

    // Связи из модели определяют фильтр таблицы деталей.
    state.oneProductListDetal = res.listDetal ?? [];

    if (selectedType) {
      if (selectedType.includes(EntityTypes.cbed)) {
        state.isDisabled = false;
        state.selected = { ...res, type: EntityTypes.cbed };
      } else {
        state.isDisabled = true;
        state.selected = null;
      }
    } else {
      state.isDisabled = false;
      state.selected = { ...res, type: EntityTypes.cbed };
    }

    if (state.status.product === 'active') {
      state.status.product = 'passive';
    }

    state.status.cbed = 'active';
  };

  /** Выбирает изделие и передаёт его сборки и детали в соседние таблицы. */
  const setProduct = async (product: ModelProduct): Promise<void | false> => {
    if (state.status.product !== null) {
      state.status.product = 'passive';
    }

    if (
      state.selected?.id === product.id ||
      state.status.product === 'active'
    ) {
      cbedStore.clearFilterCbedByProduct();
      detalStore.clearFilterDetalByProduct();
      state.status.cbed = null;
      state.status.detal = null;
      state.oneProductListCbed = [];
      state.oneProductListDetal = [];
      state.selected = null;
      state.isDisabled = true;
      state.status.product = null;
      return;
    }

    // Страница базы использует загруженную строку; модальные окна сохраняют запрос.
    const res = options.useLoadedRows
      ? product
      : await productStore.getAllProductById({ id: product.id });
    if (!res) return false;

    // Полная модель сохраняется в store только в прежнем режиме модальных окон.
    if (!options.useLoadedRows) productStore.setOneProduct(res);

    // Связи из модели определяют фильтры дочерних таблиц.
    state.oneProductListCbed = res.listCbed;
    state.oneProductListDetal = res.listDetal;

    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
      state.status.cbed = null;
    }
    state.status.product = 'active';

    if (selectedType) {
      if (selectedType.includes(EntityTypes.product)) {
        state.isDisabled = false;

        state.selected = { ...res, type: EntityTypes.product };
      } else {
        state.isDisabled = true;
        state.selected = null;
      }
    } else {
      state.isDisabled = false;

      state.selected = { ...res, type: EntityTypes.product };
    }
  };

  const handleModalCbed = (cb: Pick<ModelCbed, 'id'>): false | void => {
    if (!cb) return false;
    state.parametrs.cbed = cb.id;
    state.showModal.cbed = true;
  };

  const handleModalProduct = (
    product: Pick<ModelProduct, 'id'>
  ): false | void => {
    if (!product) return false;
    state.parametrs.product = product.id;
    state.showModal.product = true;
  };

  const handleModalDetal = (detal: Pick<ModelDetal, 'id'>): false | void => {
    if (!detal) return false;
    state.parametrs.detal = detal.id;
    state.showModal.detal = true;
  };

  const closeModal = (type: EntityTypes): void => {
    state.parametrs[type] = null;
    state.showModal[type] = null;
  };

  return {
    state,
    setDetals,
    setCbed,
    setProduct,
    handleModalCbed,
    handleModalDetal,
    handleModalProduct,
    closeModal
  };
};
