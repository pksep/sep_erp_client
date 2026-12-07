<template>
  <BaseModal
    v-model="state.selected"
    title="База продукции"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalBaseProductNew-Main' : undefined"
    :enable-data-check="false"
    :is-custom-table-update="state.isCustomTableUpdate"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="state.list"
    :openModal="props.open"
    @response="response"
    @response-add="responseAdd"
    @unmount="closeModal"
  >
    <template #title="{ title }">
      <BaseTitle
        class="base-product__title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        {{ title }}
      </BaseTitle>
    </template>

    <TableProduct
      data-tour-id="ModalBaseProductNew-Products"
      enable-discontinued-view
      :ids-to-ignore="state.idsToIgnore"
      :status="state.status.product"
      @unmount-dbl-set="infoModalProduct"
      @unmount-set="setProduct"
    />
    <TableCbed
      data-tour-id="ModalBaseProductNew-Assemblies"
      enable-discontinued-view
      :ids-to-ignore="state.idsToIgnore"
      :is-parent-filter-active="state.status.product === 'active'"
      :list-cbed="state.oneProductListCbed"
      :status="state.status.cbed"
      @unmount-dbl-set="infoModalCbed"
      @unmount-set="setCbed"
    />
    <!-- При выборе детали сборка становится passive, но остаётся её родителем. -->
    <TableDetal
      v-if="props.isShowDetal"
      data-tour-id="ModalBaseProductNew-Parts"
      enable-discontinued-view
      :ids-to-ignore="state.idsToIgnore"
      :is-parent-filter-active="
        state.status.product === 'active' || state.status.cbed !== null
      "
      :list-detal="state.oneProductListDetal"
      :status="state.status.detal"
      @unmount-dbl-set="infoDetal"
      @unmount-set="setDetals"
    />
    <template v-slot:add-table>
      <ParentFilterTable
        v-if="state.list?.length"
        class="base-product__filter-table"
        data-tour-id="ModalBaseProductNew-Selected"
        :items="state.list"
        :multiple="props.selectIsMany"
        @unmount-remove="deleteList"
      />
    </template>
  </BaseModal>
  <ModalProduct
    :id="state.parameters.product"
    :open="state.modals.product"
    @unmount-close="unmountCloseModal"
  />
  <ModalCbed
    :id="state.parameters.cbed"
    :open="state.modals.cbed"
    @unmount-close="unmountCloseModal"
  />
  <ModalDetal
    :id="state.parameters.detal"
    :open="state.modals.detal"
    @unmount-close="unmountCloseModal"
  />
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseProductNewTour } from './modal-base-product-new.tour';
/**
 * [TemplateDiscovery]:
 * /addorder/false/1/0  Прикрепить к заказу
 * [DiscoveryConditions]:
 * Кликнул на ":Добавить СБ/деталь"
 */

import {
  EntityTypes,
  ModuleInclude,
  ModelProduct,
  ModelDetal,
  ModelCbed
} from '@pksep/zod-shared';
import { nextTick, onMounted, reactive, watch } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type {
  IModalBaseProductNewProps,
  ITableProductNewProps
} from '@/components/BaseProduct/interfaces/interfaces';
import ParentFilterTable from '@/UI/ParentFilterTable.vue';

import { isClientError } from '@pksep/reqi';
import { showMessage } from '@/utils';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalBaseProductNewProps>(), {
  selectIsMany: false,
  isShowDetal: true,
  open: false
});

const state = reactive({
  selected: null,
  isDisabled: true,
  isDisabledAdd: true,
  isCustomTableUpdate: false,
  list: [],
  status: {
    cbed: null,
    product: null,
    detal: null
  },
  modals: {
    cbed: false,
    detal: false,
    product: false
  },
  parameters: {
    cbed: null,
    detal: null,
    product: null
  },

  tableItems: new Map(),
  oneProductListCbed: [],
  oneProductListDetal: [],
  idsToIgnore: []
});

const unmountCloseModal = (): void => {
  state.modals.product = false;
  state.modals.cbed = false;
  state.modals.detal = false;
};

const infoDetal = (detal: ModelDetal): void | false => {
  if (!detal) return false;
  state.parameters.detal = detal.id;
  state.modals.detal = true;
};

const infoModalCbed = (cb: ModelCbed): void | false => {
  if (!cb) return false;
  state.parameters.cbed = cb.id;
  state.modals.cbed = true;
};

const infoModalProduct = (product: ModelProduct): void | false => {
  if (!product) return false;
  state.parameters.product = product.id;
  state.modals.product = true;
};

watch(
  [
    () => state.status.product,
    () => state.status.cbed,
    () => state.status.detal
  ],
  value => {
    if (value.every(item => item === null)) {
      state.isDisabled = true;
    } else {
      state.isDisabled = false;
    }
  }
);

const setDetals = async (detal: ModelDetal): Promise<void> => {
  if (
    state.selected?.type === EntityTypes.detal &&
    state.selected.id === detal.id
  ) {
    if (state.status.product === 'passive' && state.status.cbed !== 'passive') {
      state.status.product = 'active';
    }
    if (state.status.cbed === 'passive') {
      state.status.cbed = 'active';
    }
    state.status.detal = null;
    state.selected = null;
    return;
  }
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);
  state.selected = {
    ...detal,
    type: EntityTypes.detal
  };

  if (state.status.cbed === 'active') {
    state.status.cbed = 'passive';
  }
  state.status.detal = 'active';
};

const setCbed = async (cbed: ModelCbed): Promise<void | false> => {
  try {
    if (state.status.cbed !== null) {
      state.status.cbed = 'passive';
    }

    if (
      (state.selected?.type === EntityTypes.cbed &&
        state.selected.id === cbed.id) ||
      state.status.cbed === 'active'
    ) {
      state.status.cbed = null;
      if (state.status.detal === 'active') {
        state.status.detal = null;
      }
      if (state.status.product === 'passive') {
        state.status.product = 'active';
      }
      state.oneProductListDetal = [];
      return (state.selected = null);
    }
    const res = await cbedStore.getOneCbEdById({
      id: cbed.id,
      modelsInclude: [],
      isExtension: false
    });
    if (!res) return false;

    state.oneProductListDetal = res.listDetal;
    state.selected = {
      ...res,
      type: EntityTypes.cbed
    };

    if (state.status.product === 'active') {
      state.status.product = 'passive';
    }

    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    state.status.cbed = 'active';
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const setProduct = async (product: ModelProduct): Promise<void | false> => {
  try {
    if (state.status.product !== null) {
      state.status.product = 'passive';
    }
    if (
      (state.selected?.type === EntityTypes.product &&
        state.selected.id === product.id) ||
      state.status.product === 'active'
    ) {
      if (state.status.detal === 'active') {
        state.status.detal = null;
      }
      if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
        state.status.cbed = null;
      }
      state.status.product = null;
      state.oneProductListCbed = [];
      state.oneProductListDetal = [];
      state.selected = null;
      return;
    }

    const res = await productStore.getAllProductById({
      id: product.id,
      modelsInclude: []
    });
    if (!res) return false;

    productStore.setOneProduct(res);
    state.oneProductListCbed = res.listCbed;
    state.oneProductListDetal = res.listDetal;

    if (state.status.detal === 'active') {
      state.status.detal = null;
    }
    if (state.status.cbed === 'active' || state.status.cbed === 'passive') {
      state.status.cbed = null;
    }
    state.status.product = 'active';

    state.selected = {
      ...res,
      type: EntityTypes.product
    };
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

const resetStatus = (status: {
  product: ITableProductNewProps['status'];
  cbed: ITableProductNewProps['status'];
  detal: ITableProductNewProps['status'];
}): void => Object.keys(status).forEach(k => (status[k] = null));

const clearData = (): void => {
  state.oneProductListCbed = [];
  state.oneProductListDetal = [];
  resetStatus(state.status);
};

const closeModal = (): void => {
  clearData();
  emits('close');
};

watch(
  () => props.open,
  () => {
    clearData();
    if (props.open) {
      state.isDisabledAdd = true;
      watchList(props.list);
    } else {
      state.idsToIgnore = [];
      state.selected = null;
    }
  }
);

watch(
  () => props.list,
  () => watchList(props.list)
);

const setIgnoreList = (): void => {
  const selectedIds = state.list.map(item => item.id);
  state.idsToIgnore = [...selectedIds].filter(id => id);
  clearData();
};

const watchList = (list: unknown[]): void => {
  state.list = list;
  setIgnoreList();
};

const deleteList = (list: unknown[]): void => {
  state.isDisabledAdd = false;
  watchList(list);
};

const responseAdd = (): void => {
  state.isCustomTableUpdate = true;
  if (props.selectIsMany) {
    state.list = [...state.list, state.selected];
  } else {
    state.list = [state.selected];
  }
  // Используем nextTick для сброса флага после выполнения watch внутри дочернего компонента
  nextTick(() => {
    state.isCustomTableUpdate = false;
  });

  setIgnoreList();
  state.isDisabledAdd = false;
};

const response = (list: unknown[]): void => {
  clearData();
  emits('unmount', list);
  closeModal();
};

onMounted(() => {
  watchList(props.list);
});

const { startThisTour } = useTour(
  'modal-base-product-new-tour',
  modalBaseProductNewTour
);
</script>

<style scoped>
.base-modal {
  max-width: min-content;
}

.base-product__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}

table.simple-table-yui-kit.base-product__filter-table {
  --th-vertical-padding: 12.5px;
  --td-vertical-padding: 4.5px;
  --td-horizontal-padding: 8px;
  --td-font-size: 14px;
  width: 50%;

  & :deep(th.parent-filter-table__header-designation) {
    width: 260px;
  }

  & :deep(th.parent-filter-table__header-name) {
    width: 505px;
  }

  & :deep(th.parent-filter-table__header-remove) {
    width: 50px;
  }

  & :deep(button.button-yui-kit) {
    margin-left: 3.5px;
  }

  &:deep(td.parent-filter-table__sub-header-title) {
    --td-vertical-padding: 6.5px;
    --td-font-size: 16px;
    line-height: 100%;
  }
}
</style>
