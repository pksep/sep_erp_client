<template>
  <BaseModal
    v-model="stateSelect.selected"
    title="База сборочных единиц"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalBaseCbed-Main' : undefined"
    :is-disabled="stateSelect.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="props.listCbed"
    :open-modal="props.open"
    :relative-cbed-id="props.relativeCbedId"
    :selected-row-offset="props.selectedRowOffset"
    @response="response"
    @response-add="responseAdd"
    @set-ignore-ids="setIgnoreIds"
    @unmount="closeMainModal"
  >
    <template #title="{ title }">
      <BaseTitle
        class="base-cbed__title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="startThisTour"
      >
        {{ title }}
      </BaseTitle>
    </template>

    <TableProduct
      data-tour-id="ModalBaseCbed-Products"
      light
      :data-testid="`${props.dataTestid}-TableProduct`"
      :status="stateSelect.status.product"
      @unmount-db-set="handleModalProduct"
      @unmount-set="setProduct"
    />
    <TableCbed
      data-tour-id="ModalBaseCbed-Assemblies"
      light
      :data-testid="`${props.dataTestid}-TableCbed`"
      :ids-to-ignore="state.idsToIgnore"
      :list-cbed="stateSelect.oneProductListCbed"
      :status="stateSelect.status.cbed"
      @unmount-db-set="handleModalCbed"
      @unmount-set="setCbed"
    />
  </BaseModal>
  <ModalCbed
    :id="stateSelect.parametrs.cbed"
    :data-testid="`${props.dataTestid}-ModalCbed`"
    :open="stateSelect.showModal.cbed"
    @unmount-close="closeModal(EntityTypes.cbed)"
  />
  <ModalProduct
    :id="stateSelect.parametrs.product"
    :data-testid="`${props.dataTestid}-ModalProduct`"
    :open="stateSelect.showModal.product"
    @unmount-close="closeModal(EntityTypes.product)"
  />
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseCbedTour } from './modal-base-cbed.tour';
/**
 * [TemplateDiscovery]:
 * /cbed/create Создать сборочную единицу
 * [DiscoveryConditions]:
 * Кликнул на селект "Добавить" - "Сборочную единицу (тип СБ)"
 */
// import { ModuleInclude } from '@pksep/zod-shared';
import BaseModal from '@/layouts/BaseModal.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import { reactive, watch } from 'vue';
import TableProduct from '@/components/BaseProduct/TableProductNew.vue';
import TableCbed from '@/components/CbEd/TableCbedNew.vue';
import { IModalBaseCbedProps } from '@/components/CbEd/interfaces/interfaces';
import { useDetalsSelection } from '@/extensions/use-detals-selection';
import { EntityTypes } from '@pksep/zod-shared';

const {
  state: stateSelect,
  setCbed,
  setProduct,
  handleModalCbed,
  handleModalProduct,
  closeModal,
  resetSelection
} = useDetalsSelection([EntityTypes.cbed]);

const emits = defineEmits(['unmount-close', 'responsCbed']);

const props = withDefaults(defineProps<IModalBaseCbedProps>(), {
  listCbed: () => [],
  open: false,
  getOne: false,
  dataTestid: 'ModalBaseCbed',
  parentCbeds: () => [],
  relativeCbedId: 0
});

const state = reactive({
  isDisabledAdd: true,
  units: ['шт', 'л', 'кг', 'м', 'м.куб'],
  selectedItem: {
    id: null,
    name: null,
    type: null
  },
  idsToIgnore: [],
  selecteProductId: null,
  cbedList: [],
  isShowProductModal: false,
  isShowCbedModal: false
});

const setIgnoreIds = (newIdsToIgnore: number[]): void => {
  const parentCbedIds = props.parentCbeds.map(item => item.id);
  state.idsToIgnore = [...newIdsToIgnore, ...parentCbedIds].filter(id => id);
};

const response = (list): void => {
  emits('responsCbed', list);
};

const responseAdd = (): void => {
  state.isDisabledAdd = true;
  stateSelect.isDisabled = true;
};

watch(
  () => props.open,
  (isOpen): void => {
    // Сбрасываем промежуточный выбор и открытые вложенные карточки.
    resetSelection();
    state.isDisabledAdd = true;
    if (isOpen) {
      // В новом окне действуют ограничения текущей спецификации.
      state.idsToIgnore = [
        ...props.listCbed.map(item => item.id),
        ...props.parentCbeds.map(item => item.id),
        props.relativeCbedId
      ].filter(Boolean);
    }
  },
  { immediate: true }
);

/** Сообщает родителю о закрытии окна выбора сборочных единиц. */
const closeMainModal = (): void => {
  // Родитель сбрасывает open и при необходимости восстанавливает спецификацию.
  emits('unmount-close');
};

const { startThisTour } = useTour('modal-base-cbed-tour', modalBaseCbedTour);
</script>

<style scoped>
.base-modal {
  width: 64%;
  max-width: min-content;
  --offset-height: -45px;
}

.base-cbed__title {
  --base-title-font-size: 20px;
  margin-bottom: 5px;

  & :deep(.base-title__title) {
    line-height: normal;
  }
}

:deep(.table-yui-kit__border) {
  --table-width: min-content;
}
</style>
