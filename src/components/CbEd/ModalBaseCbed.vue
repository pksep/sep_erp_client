<template>
  <BaseModal
    title="База сборочных единиц"
    :open-modal="state.openModal"
    :is-disabled="state.isDisabled"
    :list="props.listCbed"
    :data-testid="props.dataTestid"
    v-model="state.selected.cbed"
    :relative-cbed-id="props.relativeCbedId"
    @response="response"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeModal"
  >
    <TableProduct
      :data-testid="`${props.dataTestid}-TableProduct`"
      @unmount-set="setProduct"
      @unmount-db-set="infoModalProduct"
      light
    />
    <TableCbed
      :data-testid="`${props.dataTestid}-TableCbed`"
      @unmount-set="setCbed"
      @unmount-db-set="infoModalCbed"
      :list-cbed="state.oneProductListCbed"
      :ids-to-ignore="state.idsToIgnore"
      light
    />
  </BaseModal>
  <ModalCbed
    :id="state.parametrs_cbed"
    :key="state.cbedModalKey"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    v-if="state.parametrs_cbed"
  />
  <ModalProduct
    :id="state.parametrs_product"
    :key="state.productModalKey"
    :data-testid="`${props.dataTestid}-ModalProduct`"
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
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { onMounted, reactive } from 'vue';
// import { useCbedStore } from '@/stores/cbed';
// import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';

// const productStore = useProductStore();
// const cbedStore = useCbedStore();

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
  tr: null,
  tr_cb: null,
  tr_product: null,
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
  idsToIgnore: [],
  selecteProductId: null,
  cbedList: [],
  openModal: false
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  state.idsToIgnore = [...newIdsToIgnore, ...parentCbedIds].filter(id => id);
};

const response = (list): void => {
  emits('responsCbed', list);
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs_cbed = cb.id;
  state.cbedModalKey = random(1, 999);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs_product = product.id;
  state.productModalKey = random(1, 999);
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
