<template>
  <BaseModal
    :openModal="state.openModal"
    title="База деталей"
    :is-disabled="state.isDisabled"
    :list="props.listDetal"
    :data-testid="props.dataTestid"
    v-model="state.selected.detal"
    @response="response"
    @setIgnoreIds="setIgnoreIds"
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
      @unmount_set_detal="setDetals"
      @unmount_db_set_detal="infoDetal"
      :list-detal="state.oneProductListDetal"
      :ids-to-ignore="state.idsToIgnore"
    />
  </BaseModal>
  <ModalProduct
    :id="state.parametrs.product"
    :key="state.parametrs.productKey"
    v-if="state.parametrs.product"
  />
  <ModalCbed
    :id="state.parametrs.cbed"
    :key="state.parametrs.cbedKey"
    v-if="state.parametrs.cbed"
  />
  <ModalDetal
    :id="state.parametrs.detal"
    :key="state.parametrs.detalKey"
    v-if="state.parametrs.detal"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { random } from 'lodash';
import BaseModal from '@/layouts/BaseModal';
import ModalCbed from '@/components/CbEd/ModalCbed';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
// import { useDetalStore } from '@/stores/detal';
// import { useCbedStore } from '@/stores/cbed';
// import { useProductStore } from '@/stores/product';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';

// const productStore = useProductStore();
// const cbedStore = useCbedStore();
// const detalStore = useDetalStore();
const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {
  dataTestid: 'ModalBaseDetal',
  listDetal: () => []
});
const emits = defineEmits(['unmount-response-detal', 'unmount']);

const state = reactive({
  oneProductListCbed: [],
  oneProductListDetal: [],
  selected: {
    product: null,
    cbed: null,
    detal: null
  },
  tr: {
    product: null,
    cbed: null,
    detal: null
  },
  parametrs: {
    product: null,
    detal: null,
    cbed: null,
    detalKey: random(1, 999),
    cbedKey: random(1, 999),
    productKey: random(1, 999)
  },
  isDisabled: true,
  detalList: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  openModal: false,
  idsToIgnore: []
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

const infoDetal = detal => {
  state.parametrs.detal = detal.id;
  state.parametrs.detalKey = random(1, 999);
};

const infoModalCbed = cb => {
  if (!cb) return false;
  state.parametrs.cbed = cb.id;
  state.parametrs.cbedKey = random(1, 999);
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs.product = product.id;
  state.parametrs.productKey = random(1, 999);
};

const response = (list: IListType[]): void => {
  emits('unmount-response-detal', list);
};

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
  state.openModal = true;
  const selectedIds = props.listDetal.map(item => item.id);
  state.idsToIgnore = [...selectedIds].filter(id => id);
});

const closeModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 95%;
  max-width: min-content;
  --offset-height: 20px;
}
</style>
