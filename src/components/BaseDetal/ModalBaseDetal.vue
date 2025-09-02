<template>
  <BaseModal
    :openModal="state.openModal"
    title="База деталей"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listDetal"
    :data-testid="props.dataTestid"
    v-model="stateSelect.selected"
    @response="response"
    @response-add="responseAdd"
    @setIgnoreIds="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <TableProduct
      @unmount-set="setProduct"
      @unmount-db-set="handleModalProduct"
      :status="stateSelect.status.product"
    />
    <TableCbed
      @unmount-set="setCbed"
      @unmount-db-set="handleModalCbed"
      :list-cbed="stateSelect.oneProductListCbed"
      :status="stateSelect.status.cbed"
    />
    <TableDetal
      @unmount-set="setDetals"
      @unmount-db-set="handleModalDetal"
      :list-detal="stateSelect.oneProductListDetal"
      :ids-to-ignore="state.idsToIgnore"
      :status="stateSelect.status.detal"
    />
  </BaseModal>
  <ModalProduct
    :open="stateSelect.showModal.product"
    :id="stateSelect.parametrs.product"
    @unmount="closeModal(EntityTypes.product)"
  />
  <ModalCbed
    :open="stateSelect.showModal.cbed"
    :id="stateSelect.parametrs.cbed"
    @unmount="closeModal(EntityTypes.cbed)"
  />
  <ModalDetal
    :open="stateSelect.showModal.detal"
    :id="stateSelect.parametrs.detal"
    @unmount="closeModal(EntityTypes.cbed)"
  />
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { computed, onMounted, reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { useAuthStore } from '@/stores/auth';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@sep-erp-server/zod-shared';

const authStore = useAuthStore();

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {
  dataTestid: 'ModalBaseDetal',
  listDetal: () => []
});
const emits = defineEmits(['unmount-response-detal', 'unmount']);

const {
  state: stateSelect,
  setCbed,
  setProduct,
  setDetals,
  handleModalCbed,
  handleModalDetal,
  handleModalProduct,
  closeModal
} = useDetalsSelection();

const state = reactive({
  isDisabledAdd: false,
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

const response = (list: IListType[]): void => {
  emits('unmount-response-detal', list);
};

const responseAdd = (): void => {
  if (props.get_one) {
    state.isDisabledAdd = true;
  } else {
    stateSelect.isDisabled = true;
    state.isDisabledAdd = true;
  }
};

onMounted(async () => {
  if (props.listDetal) state.detalList = props.listDetal;
  state.openModal = true;
  const selectedIds = props.listDetal.map(item => item.id);
  state.idsToIgnore = [...selectedIds].filter(id => id);
});

const closeMainModal = (): void => {
  state.openModal = false;

  emits('unmount');
};
</script>

<style scoped>
.base-modal {
  width: 95%;
  max-width: min-content;
  --offset-height: 20px;
  --th-vertical-padding: 13px;
  --th-horizontal-padding: 8px;
  --td-vertical-padding: 11.5px;
  --td-horizontal-padding: 8px;
}
</style>
