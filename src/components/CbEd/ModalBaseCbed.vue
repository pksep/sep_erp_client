<template>
  <BaseModal
    title="База сборочных единиц"
    :open-modal="state.openModal"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listCbed"
    :data-testid="props.dataTestid"
    v-model="stateSelect.selected"
    :relative-cbed-id="props.relativeCbedId"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <TableProduct
      :data-testid="`${props.dataTestid}-TableProduct`"
      @unmount-set="setProduct"
      @unmount-db-set="handleModalProduct"
      :status="stateSelect.status.product"
      light
    />
    <TableCbed
      :data-testid="`${props.dataTestid}-TableCbed`"
      @unmount-set="setCbed"
      @unmount-db-set="handleModalCbed"
      :status="stateSelect.status.cbed"
      :list-cbed="stateSelect.oneProductListCbed"
      :ids-to-ignore="state.idsToIgnore"
      light
    />
  </BaseModal>
  <ModalCbed
    :open="state.isShowCbedModal"
    :id="state.parametrs_cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    @unmount="unmountCloseModal"
  />
  <ModalProduct
    :open="state.isShowProductModal"
    :id="state.parametrs_product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
    @unmount="unmountCloseModal"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */
// import { ModuleInclude } from '@sep-erp-server/zod-shared';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@sep-erp-server/zod-shared';

const {
  state: stateSelect,
  setCbed,
  setProduct,
  handleModalCbed,
  handleModalProduct,
  closeModal
} = useDetalsSelection();

const emits = defineEmits(['unmount', 'responsCbed']);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  openModal: false,
  getOne: false,
  dataTestid: 'ModalBaseCbed',
  parentCbeds: () => [],
  relativeCbedId: 0
});

const state = reactive({
  isDisabledAdd: true,
  tr: null,
  tr_cb: null,
  tr_product: null,
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  cbedModalKey: 0,
  units: ['шт', 'л', 'кг', 'м', 'м.куб'],
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  idsToIgnore: [],
  selecteProductId: null,
  cbedList: [],
  openModal: false,
  isShowProductModal: false,
  isShowCbedModal: false
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrs_cbed = null;
  state.parametrs_product = null;
};

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  state.idsToIgnore = [...newIdsToIgnore, ...parentCbedIds].filter(id => id);
};

const response = (list): void => {
  emits('responsCbed', list);
};

const responseAdd = (): void => {
  if (props.getOne) {
    state.isDisabledAdd = true;
  } else {
    stateSelect.isDisabled = true;
    state.isDisabledAdd = true;
  }
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.isShowCbedModal = true;
};

const setProduct = async ({ product, e }) => {
  state.selected.cbed = null;
  if (state.selected.product !== null) {
    state.tr_product.classList.remove('passive');
  }
  if (state.selected.product?.id === product.id) {
    e.classList.remove('active');
    state.oneProductListCbed = [];
    state.oneProductListDetal = [];
    state.selected.product = null;
    state.isDisabled = true;
    return;
  }

  const res = await productStore.getAllProductById({
    id: product.id
  });
  if (!res) return false;
  state.selected.product = res;

  productStore.setOneProduct(res);
  state.oneProductListCbed = res.listCbed;
  state.oneProductListDetal = res.listDetal;

  state.tr_product = eSelectSpan(state.tr_product, e, 'active');
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.isShowProductModal = true;
};

onMounted(() => {
  state.openModal = true;
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  const selectedIds = props.listCbed.map(item => item.id);
  state.idsToIgnore = [
    ...selectedIds,
    ...parentCbedIds,
    props.relativeCbedId
  ].filter(id => id);
});

const closeMainModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 64%;
  max-width: min-content;
  --offset-height: -45px;
}

:deep(.table-yui-kit__border) {
  --table-width: min-content;
}
</style>
