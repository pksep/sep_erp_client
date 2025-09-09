<template>
  <BaseModal
    :open-modal="props.open"
    title="Добавление техники и инвентаря"
    :is-disabled-add="state.isDisabled"
    :get-one="props.getOne"
    :list="state.inventaryList"
    v-model="state.inventaryList"
    :data-testid="props.dataTestid"
    @response="response"
    @unmount="closeModal"
  >
    <TableInventaryList
      :is-filter="false"
      @unmount-set="unmountSetAttachment"
    />
  </BaseModal>
</template>

<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /filebase База Файлов
 * [DiscoveryConditions]:
 * Кликнул на кнопку "присвоить к ..." -> "Присвоить к Технике или инвентарю"
 */

import { reactive } from 'vue';
import { IModalBaseInventaryProps } from '@/components/Inventary/interfaces/interfaces';
import BaseModal from '@/layouts/BaseModal.vue';
import TableInventaryList from './TableInventaryList.vue';
import { ModelInventary } from '@sep-erp-server/zod-shared';

const props = withDefaults(defineProps<IModalBaseInventaryProps>(), {
  getOne: true
});

const emits = defineEmits(['unmount-response', 'unmount-close']);

const state = reactive({
  isDisabled: true,
  inventaryList: [],
  inventaryListId: []
});

const unmountSetAttachment = (entity: ModelInventary): void => {
  state.isDisabled = false;
  state.inventaryList = [...state.inventaryList, entity];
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
  state.isDisabled = true;
  emits('unmount-close');
};
</script>

<style scoped></style>
