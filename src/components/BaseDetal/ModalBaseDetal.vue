<template>
  <BaseModal
    v-model="stateSelect.selected"
    title="База деталей"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalBaseDetal-Main' : undefined"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listDetal"
    :open-modal="props.open"
    :selected-row-offset="props.selectedRowOffset"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <template #title="{ title }">
      <BaseTitle
        class="base-detal__title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        {{ title }}
      </BaseTitle>
    </template>

    <TableProduct
      data-tour-id="ModalBaseDetal-Products"
      :status="stateSelect.status.product"
      @unmount-db-set="handleModalProduct"
      @unmount-set="setProduct"
    />
    <TableCbed
      data-tour-id="ModalBaseDetal-Assemblies"
      :list-cbed="stateSelect.oneProductListCbed"
      :status="stateSelect.status.cbed"
      @unmount-db-set="handleModalCbed"
      @unmount-set="setCbed"
    />
    <TableDetal
      data-tour-id="ModalBaseDetal-Parts"
      :ids-to-ignore="state.idsToIgnore"
      :list-detal="stateSelect.oneProductListDetal"
      :status="stateSelect.status.detal"
      @unmount-db-set="handleModalDetal"
      @unmount-set="setDetals"
    />
  </BaseModal>
  <ModalProduct
    :id="stateSelect.parametrs.product"
    :open="stateSelect.showModal.product"
    @unmount-close="closeModal(EntityTypes.product)"
  />
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    :open="stateSelect.showModal.cbed"
    @unmount-close="closeModal(EntityTypes.cbed)"
  />
  <ModalDetal
    :id="stateSelect.parametrs.detal"
    :open="stateSelect.showModal.detal"
    @unmount-close="closeModal(EntityTypes.detal)"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseDetalTour } from './modal-base-detal.tour';
/**
 * [TemplateDiscovery]:
 * /product/edit/false/17 Обновление Изделия
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" 3 пункт - деталь (тип Д)
 */
import { reactive, watch } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import TableDetal from '@/components/BaseDetal/TableDetalNew.vue';
import { IModalBaseDetalProps } from '@/components/BaseDetal/interfaces/interfaces';
import { IListType } from '@/layouts/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@pksep/zod-shared';

const props = withDefaults(defineProps<IModalBaseDetalProps>(), {
  dataTestid: 'ModalBaseDetal',
  open: false,
  listDetal: () => []
});
const emits = defineEmits(['unmount-response-detal', 'unmount-close']);

const {
  state: stateSelect,
  setCbed,
  setProduct,
  setDetals,
  handleModalCbed,
  handleModalDetal,
  handleModalProduct,
  closeModal,
  resetSelection
} = useDetalsSelection([EntityTypes.detal]);

const state = reactive({
  isDisabledAdd: false,
  idsToIgnore: []
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  state.idsToIgnore = [...newIdsToIgnore].filter(id => id);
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

watch(
  () => props.open,
  (isOpen): void => {
    // Сбрасываем промежуточный выбор, включая открытые карточки деталей.
    resetSelection();
    state.isDisabledAdd = false;
    if (isOpen) {
      state.idsToIgnore = props.listDetal.map(item => item.id).filter(Boolean);
    }
  },
  { immediate: true }
);

/** Сообщает родителю о закрытии окна выбора деталей. */
const closeMainModal = (): void => {
  // Родитель сбрасывает open и при необходимости восстанавливает спецификацию.
  emits('unmount-close');
};

const { startThisTour } = useTour('modal-base-detal-tour', modalBaseDetalTour);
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

.base-detal__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}
</style>
