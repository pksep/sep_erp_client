<template>
  <BaseModal
    v-model="state.equipmentList"
    class="modal-base-equipment"
    title="Добавление Оборудования"
    :data-testid="props.dataTestid"
    :enable-data-check="false"
    :get-one="props.getOne"
    :is-disabled-add="state.isDisabled"
    :list="state.equipmentList"
    :open-modal="props.open"
    @response="response"
    @unmount="closeModal"
  >
    <template #default>
      <TableEquipmentList
        :is-filters="false"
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

import { reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import { IModalBaseEquipmentProps } from '@/components/Equipment/interfaces/interfaces';
import TableEquipmentList from './TableEquipmentList.vue';
import { watch } from 'vue';
import { ModelEquipment } from '@pksep/zod-shared';

const emits = defineEmits(['unmount-close', 'unmount-response']);

const props = withDefaults(defineProps<IModalBaseEquipmentProps>(), {});

const state = reactive({
  loader: false,
  openInformation: false,
  isDisabled: true,
  eqModalId: null,
  equipmentList: [],
  equipmentListId: []
});

const unmountSetAttachment = (eq: ModelEquipment): void => {
  state.isDisabled = false;
  state.equipmentList = [...state.equipmentList, eq];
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
  state.eqModalId = null;
  state.isDisabled = true;
  emits('unmount-close');
};

watch(
  () => props.open,
  () => {
    if (props.listEquipment) {
      state.equipmentList = props.listEquipment;
      props.listEquipment.forEach(el => state.equipmentListId.push(el.id));
    }
  }
);
</script>

<style scoped></style>
