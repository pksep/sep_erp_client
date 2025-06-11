<template>
  <BaseModal
    :openModal="props.open"
    title="База продукции"
    :list="props.list"
    :box-fields="boxFields"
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
  EntityTypes,
  ModuleInclude,
  ModelProduct
} from '@sep-erp-server/zod-shared';
import { reactive, computed, watch } from 'vue';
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
  isDisabled: true,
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

const boxFields = computed(() => ['designation', 'name', 'remove']);

const infoDetal = (): void | false => {
  if (!state.selected) return;

  state.parameters.detal = state.selected.detal.id;
  state.modals.detal = true;
};
const infoModalCbed = ({ cb }): void | false => {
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
  [() => state.tr.product, () => state.tr.cbed, () => state.tr.detal],
  value => {
    console.log('contains class', value);
    if (value.every(item => item === null)) {
      state.isDisabled = true;
    } else {
      state.isDisabled = false;
    }
  }
);

const setDetals = async ({ detal }): Promise<void> => {
  state.selected = {
    ...detal,
    type: EntityTypes.detal
  };

  if (state.selected && state.selected?.id == detal.id) {
    state.tr.detal = null;
  }
  const res = await detalStore.getOneDetal({
    id: detal.id,
    modelsInclude: [ModuleInclude.material, ModuleInclude.document]
  });
  detalStore.addOneSelectDetal(res);

  if (state.tr.cbed === 'active') {
    state.tr.cbed = 'passive';
  }
  state.tr.detal = 'active';
};

const setCbed = async ({ cbed }): Promise<void | false> => {
  if (state.tr.cbed !== null) {
    state.tr.cbed = 'passive';
  }

  if (state.selected && state.selected?.id == cbed.id) {
    detalStore.clearFilterDetalByProduct();
    state.tr.cbed = null;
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
  if (state.tr.product === 'active') {
    state.tr.product = 'passive';
  }

  if (state.tr.detal === 'active') {
    state.tr.detal = null;
  }
  state.tr.cbed = 'active';
};

const setProduct = async ({ product }): Promise<void | false> => {
  if (state.tr.product !== null) {
    state.tr.product = 'passive';
  }
  if (state.selected?.id === product.id) {
    cbedStore.clearFilterCbedByProduct();
    detalStore.clearFilterDetalByProduct();
    state.tr.product = null;
    if (state.tr.detal === 'active') {
      state.tr.detal = null;
    }
    if (state.tr.cbed === 'active' || state.tr.cbed === 'passive') {
      state.tr.cbed = null;
    }
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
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

  if (state.tr.detal === 'active') {
    state.tr.detal = null;
  }
  if (state.tr.cbed === 'active' || state.tr.cbed === 'passive') {
    state.tr.cbed = null;
  }

  state.tr.product = 'active';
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
