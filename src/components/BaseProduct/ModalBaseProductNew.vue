<template>
  <BaseModal
    :openModal="props.open"
    title="База продукции"
    :list="props.list"
    :is-disabled="state.isDisabled"
    :data-testid="props.dataTestid"
    v-model="state.selected"
    @response="response"
    @response-add="responseAdd"
    @unmount="closeModal"
  >
    <TableProduct
      @unmount-set="setProduct"
      @unmount-db-set="infoModalProduct"
      :status="state.status.product"
    />
    <TableCbed
      @unmount-set="setCbed"
      @unmount-db-set="infoModalCbed"
      :status="state.status.cbed"
      :list-cbed="state.oneProductListCbed"
    />
    <TableDetal
      v-if="props.isShowDetal"
      @unmount-set="setDetals"
      @unmount-db-set="infoDetal"
      :status="state.status.detal"
      :list-detal="state.oneProductListDetal"
    />
    <template #integrated>
      <ParentFilterTable :table-items="state.tableItems" />
    </template>
  </BaseModal>
  <ModalProduct
    :id="state.parameters.product"
    :open="state.modals.product"
    @unmount="state.modals.product = false"
  />
  <ModalCbed
    :id="state.parameters.cbed"
    :open="state.modals.cbed"
    @unmount="state.modals.cbed = false"
  />
  <ModalDetal
    :id="state.parameters.detal"
    :open="state.modals.detal"
    @unmount="state.modals.detal = false"
  />
</template>

<script setup lang="ts">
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
} from '@sep-erp-server/zod-shared';
import { reactive, watch } from 'vue';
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
import type {
  IModalBaseProductAllProps,
  ITableProductNewProps
} from '@/components/BaseProduct/interfaces/interfaces';
import ParentFilterTable from '@/UI/ParentFilterTable.vue';

const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();

const emits = defineEmits(['unmount', 'close']);

const props = withDefaults(defineProps<IModalBaseProductAllProps>(), {
  selectIsMany: false,
  isShowDetal: true,
  open: false
});

const state = reactive({
  selected: null,
  isDisabled: true,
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
  oneProductListDetal: []
});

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
  if (state.selected && state.selected?.id === detal.id) {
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
  if (state.status.cbed !== null) {
    state.status.cbed = 'passive';
  }

  if (
    (state.selected && state.selected?.id == cbed.id) ||
    state.status.cbed === 'active'
  ) {
    detalStore.clearFilterDetalByProduct();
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
    id: cbed.id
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
};

const setProduct = async (product: ModelProduct): Promise<void | false> => {
  if (state.status.product !== null) {
    state.status.product = 'passive';
  }
  if (state.selected?.id === product.id || state.status.product === 'active') {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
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
    id: product.id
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
};

const resetStatus = (status: {
  product: ITableProductNewProps['status'];
  cbed: ITableProductNewProps['status'];
  detal: ITableProductNewProps['status'];
}): void => Object.keys(status).forEach(k => (status[k] = null));

const closeModal = (): void => {
  resetStatus(state.status);
  state.oneProductListCbed = [];
  state.oneProductListDetal = [];
  emits('close');
};

const response = (list: unknown[]): void => {
  resetStatus(state.status);
  state.oneProductListCbed = [];
  state.oneProductListDetal = [];

  emits('unmount', list);
  closeModal();
};
</script>

<style scoped>
.base-modal {
  max-width: min-content;
}

:deep(.base-pagination-table),
:deep(.data-items) {
  --background: #f8f9fd;
  --primary: var(--background);
}

:deep(table) {
  width: 100%;

  & th.base-modal__table-name {
    width: 505px;
  }

  & th.base-modal__table-remove {
    width: 50px;
  }

  &.table-yui-kit td.table-yui-kit__td button.button-yui-kit {
    margin-left: 3px;
  }
}
</style>
