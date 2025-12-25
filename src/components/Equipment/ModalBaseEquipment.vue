<template>
  <BaseModal
    v-model="state.equipments"
    class="modal-base-equipment"
    title="Добавление Оборудования"
    :box-fields="['remove', 'name']"
    :data-testid="props.dataTestid"
    :enable-data-check="false"
    :get-one="props.getOne"
    :is-disabled="state.isDisabled"
    :is-disabled-add="state.isDisabledAdd"
    :list="state.selectedEquipments"
    :open-modal="props.open"
    @response="response"
    @response-add="unmountAddSelectItem"
    @unmount="closeModal"
  >
    <template #default>
      <TableEquipmentList
        :hidden-ids
        :is-filters="false"
        :t-operation-id
        @unmount-set="unmountSetAttachment"
      />
    </template>
  </BaseModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на "Присвоить к..." -> "Присвоить к оборудованию"
 */

import { computed, reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import { IModalBaseEquipmentProps } from '@/components/Equipment/interfaces/interfaces';
import TableEquipmentList from './TableEquipmentList.vue';
import { watch } from 'vue';
import { ModelEquipment } from '@pksep/zod-shared';

const emits = defineEmits(['unmount-close', 'unmount-response']);

const props = withDefaults(defineProps<IModalBaseEquipmentProps>(), {
  getOne: false
});

const state = reactive({
  loader: false,
  openInformation: false,
  isDisabled: true,
  isDisabledAdd: true,
  eqModalId: null,
  equipments: null,
  selectedEquipments: []
});

const hiddenIds = computed((): number[] => {
  return props?.listEquipment?.map(eq => eq.id) || [];
});

const unmountSetAttachment = (eq: ModelEquipment): void => {
  if (state.equipments?.id === eq.id) {
    state.isDisabled = true;
    state.isDisabledAdd = true;
    state.equipments = null;
    return;
  }

  if (!props.getOne) {
    state.isDisabled = false;
  } else {
    state.isDisabledAdd = false;
  }

  state.equipments = eq;
};

const unmountAddSelectItem = (eq: ModelEquipment[]): void => {
  state.selectedEquipments = eq;

  if (state.selectedEquipments.length > 0) {
    state.isDisabledAdd = false;
  }
};

const response = (list: unknown[]): void => {
  if (props.getOne) {
    emits('unmount-response', list[0]);
  } else {
    emits('unmount-response', list);
  }
  closeModal();
};

const closeModal = (): void => {
  reset();

  emits('unmount-close');
};

const reset = (): void => {
  state.eqModalId = null;
  state.isDisabled = true;
  state.isDisabledAdd = true;
  state.selectedEquipments = [];
};

watch(
  () => props.open,
  () => {
    if (!props.open) return;

    if (props.listEquipment) {
      state.equipments = props.listEquipment;
      props.listEquipment.forEach(el => state.selectedEquipments.push(el));
    }
  }
);
</script>

<style scoped></style>
