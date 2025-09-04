<template>
  <BaseModal
    title="База сборочных единиц"
    :open-modal="state.openModal"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listCbed"
    :data-testid="props.dataTestid"
    v-model="state.selected.cbed"
    :relative-cbed-id="props.relativeCbedId"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeModal"
  >
    <TableProduct
      :data-testid="`${props.dataTestid}-TableProduct`"
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
      light
    />
    <TableCbed
      :data-testid="`${props.dataTestid}-TableCbed`"
      @unmount_set_cbed="setCbed"
      @unmount_db_set_cbed="infoModalCbed"
      :list-cbed="state.oneProductListCbed"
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
import { random } from 'lodash';
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct.vue';
import TableCbed from '@/components/CbEd/TableCbed';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();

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
  isDisabled: true,
  isDisabledAdd: true,
  tr: null,
  tr_cb: null,
  tr_product: null,
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  cbedModalKey: 0,
  units: ['шт', 'л', 'кг', 'м', 'м.куб'],
  selected: {
    detal: null,
    product: null,
    cbed: null
  },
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

const setCbed = async ({ cbed, e }) => {
  if (state.selected.cbed !== null) {
    state.tr_cb?.classList.remove('passive');
  }
  if (state.selected.cbed && state.selected.cbed.id == cbed.id) {
    e.classList.remove('active');
    state.oneProductListDetal = [];
    state.isDisabled = true;
    return (state.selected.cbed = null);
  }
  const res = await cbedStore.getOneCbEdById({
    id: cbed.id
  });
  if (!res) return false;

  const result = await cbedStore.getOneCbEdBelongs(res.id);
  if (!result) return false;

  res.detals = result.detals;
  res.products = result.products;
  state.oneProductListDetal = result.listDetal;
  state.selected.cbed = res;
  cbedStore.setOneCbed(res);

  if (state.tr_product && state.tr_product.classList.contains('active')) {
    state.tr_product.classList.replace('active', 'passive');
    state.selected.product.passive = true;
  }

  state.isDisabled = false;
  state.tr_cb = eSelectSpan(state.tr_cb, e, 'active');
};

const response = (list): void => {
  emits('responsCbed', list);
};

const responseAdd = (): void => {
  if (props.getOne) {
    state.isDisabledAdd = true;
  } else {
    state.isDisabled = true;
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

const closeModal = (): void => {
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
