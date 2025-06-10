<template>
  <BaseModal
    :openModal="props.open"
    title="База продукции"
    :is-disabled="state.isDisabled"
    :data-testid="props.dataTestid"
    v-model="state.selected"
    @response="response"
    @unmount="closeModal"
  >
    <TableProduct
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
    />
    <TableCbed
      @unmount_set_cbed="setCbed"
      @unmount_db_set_cbed="infoModalCbed"
      :list-cbed="state.oneProductListCbed"
    />
    <TableDetal
      v-if="props.isShowDetal"
      @unmount_set_detal="setDetals"
      @unmount_db_set_detal="infoDetal"
      :list-detal="state.oneProductListDetal"
    />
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
  eSelectSpan,
  EntityTypes,
  ModuleInclude,
  ModelProduct
} from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { useDetalStore } from '@/stores/detal';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct.vue';
import TableCbed from '@/components/CbEd/TableCbed.vue';
import TableDetal from '@/components/BaseDetal/TableDetal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import BaseModal from '@/layouts/BaseModal.vue';
import type { IModalBaseProductAllProps } from '@/components/BaseProduct/interfaces/interfaces';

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
  isDisabled: false,
  tr: {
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

  oneProductListCbed: [],
  oneProductListDetal: []
});

const setDetals = async ({ detal, e }) => {
  state.selected = {
    ...detal,
    type: EntityTypes.detal
  };


  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);

  if (state.tr.cbed?.classList.contains('active')) {
    state.tr.cbed.classList.replace('active', 'passive');
  }
  state.tr.detal = eSelectSpan(state.tr.detal, e, 'active');
};

const infoDetal = () => {
  if (!state.selected) return false;

  state.parameters.detal = state.selected.detal.id;
  state.modals.detal = true;
};
const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parameters.cbed = cb.id;
  state.modals.cbed = true;
};

const infoModalProduct = (product: ModelProduct): void | false => {
  if (!product) return false;
  state.parameters.product = product.id;
  state.modals.product = true;
};

const setCbed = async ({ cbed, e }) => {
  if (state.tr.cbed !== null) {
    state.tr.cbed?.classList.remove('passive');
  }

  if (state.selected && state.selected?.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    e.classList.remove('active');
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
  if (state.tr.product && state.tr.product.classList.contains('active')) {
    state.tr.product.classList.replace('active', 'passive');
  }
  state.tr.cbed = eSelectSpan(state.tr.cbed, e, 'active');
};

const setProduct = async ({ product, e }) => {
  if (state.tr.product !== null) {
    state.tr.product.classList.remove('passive');
  }
  if (state.selected?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    e.classList.remove('active');
    state.selected = null;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;

  state.selected = {
    ...res,
    type: EntityTypes.product
  };
  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr.product = eSelectSpan(state.tr.product, e, 'active');
};

const closeModal = (): void => {
  emits('close');
};

const response = (list): void => {
  emits('unmount', list);
  closeModal();
};
</script>

<style scoped>
h3 {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}

:deep(.base-pagination-table),
:deep(.data-items) {
  --background: #f8f9fd;
  --primary: var(--background);
}

:deep(table.table-yui-kit, tr.table-yui-kit__tr) {
  --background: var(--white);
  background: var(--background);
}

:deep(.modal-yui-kit__modal-content) {
  padding: 30px;
}

:deep(.short-information__modal .modal-yui-kit__modal-content) {
  padding: 0;
}

:deep(table.table-yui-kit tbody.table-yui-kit__tbody) {
  height: calc(100vh - 440px);
}

.main_table_control {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.header_block input[type='text'] {
  width: 100%;
}
</style>
