<template>
  <BaseModal
    :openModal="state.openModal"
    title="База сборочных единиц"
    :is-disabled="state.isDisabled"
    :list="props.listCbed"
    :data-testid="props.dataTestid"
    v-model="state.selected.cbed"
    @response="response"
    @unmount="closeModal"
  >
    <TableProduct
      @unmount_set_product="setProduct"
      @unmount_db_set_product="infoModalProduct"
      light
    />

    <TableCbed
      @unmount_set_cbed="setCbed"
      @unmount_db_set_cbed="infoModalCbed"
      :ids-to-ignore="state.idsToIgnore"
      :list-cbed="state.oneProductListCbed"
      light
    />
  </BaseModal>
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    v-if="state.parametrs_cbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    v-if="state.parametrs_product"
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
import BaseModal from '@/layouts/BaseModal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { onBeforeMount, onMounted, reactive } from 'vue';
import { useCbedStore } from '@/stores/cbed';
import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProduct';
import TableCbed from '@/components/CbEd/TableCbed';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';

const productStore = useProductStore();
const cbedStore = useCbedStore();

const emits = defineEmits(['unmount', 'responsCbed']);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  openModal: false,
  getOne: false,
  dataTestid: 'ModalBaseCbed'
});

const state = reactive({
  isDisabled: true,
  tr: null,
  tr_cb: null,
  tr_product: null,
  idsToIgnore: [],
  oneProductListCbed: [],
  parametrs_cbed: null,
  parametrs_product: null,
  productModalKey: random(1, 999),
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

  selecteProductId: null,
  cbedList: [],
  openModal: false
});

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

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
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
  state.productModalKey = random(1, 999);
};

onBeforeMount(async () => {
  state.relativeId = Number(props?.relativeCbedId);
  state.idsToIgnore = []
    .concat(props.listCbed.map(currentCbed => currentCbed.id))
    .filter(Boolean);
});

onMounted(() => {
  state.openModal = true;
});

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => {
    emits('unmount');
  }, 100);
};
</script>

<style scoped>
.base-modal {
  width: 64%;
  max-width: min-content;
}

:deep(.table-yui-kit__border) {
  --table-width: 70%;
}
</style>
