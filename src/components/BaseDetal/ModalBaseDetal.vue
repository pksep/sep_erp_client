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
    :open="state.isShowProductModal"
    :id="state.parametrs.product"
    @unmount="unmountCloseModal"
  />
  <ModalCbed
    :open="state.isShowCbedModal"
    :id="state.parametrs.cbed"
    @unmount="unmountCloseModal"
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
import { random } from 'lodash';
import { eSelectSpan, ModuleInclude } from '@sep-erp-server/zod-shared';
import BaseModal from '@/layouts/BaseModal';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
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
    detalKey: random(1, 999)
  },
  isShowProductModal: false,
  isShowCbedModal: false,
  isDisabled: true,
  detalList: [],
  hasAcess: computed(() =>
    authStore.hasRoleAccess('baseDetal', 'changeEverything')
  ),
  openModal: false,
  idsToIgnore: []
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.parametrs.detal = null;
  state.parametrs.product = null;
  state.parametrs.cbed = null;
};

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
};

const infoDetal = detal => {
  state.parametrs.detal = detal.id;
  state.parametrs.detalKey = random(1, 999);
};

const infoModalCbed = ({ cb }) => {
  if (!cb) return false;
  state.parametrs.cbed = cb.id;
  state.isShowCbedModal = true;
};

const infoModalProduct = product => {
  if (!product) return false;
  state.parametrs.product = product.id;
  state.isShowProductModal = true;
};

const response = (list: IListType[]): void => {
  emits('unmount-response-detal', list);
};

const responseAdd = (): void => {
  if (!props.get_one) {
    stateSelect.isDisabled = true;
    state.isDisabledAdd = false;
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
