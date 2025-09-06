<template>
  <BaseModal
    :open-modal="props.open"
    title="Добавление Инструмента"
    :is-disabled-add="state.isDisabled"
    :list="state.instrumentList"
    v-model="state.instrumentList"
    :get-one="props.getOne"
    :data-testid="props.dataTestid"
    @response="response"
    @unmount="closeModal"
  >
    <TableInstrumentList
      :instance-type-index="props.typeInstrument"
      @set="unmountSetAttachment"
      no-filter
    />
  </BaseModal>
</template>
<script setup lang="ts">
import { reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import TableInstrumentList from './TableInstrumentList.vue';
import type { IModalBaseToolProps } from '@/components/Instrument/interfaces/interfaces';
import { watch } from 'vue';
import { ModelInstrument } from '@sep-erp-server/zod-shared';

const emits = defineEmits(['unmount-close', 'unmount-response']);

const props = withDefaults(defineProps<IModalBaseToolProps>(), {
  typeInstrument: 0
});

const state = reactive({
  isDisabled: true,
  instrumentList: [],
  instrumentListId: []
});

const unmountSetAttachment = (entity: ModelInstrument): void => {
  state.isDisabled = false;
  state.instrumentList = [...state.instrumentList, entity];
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

watch(
  () => props.open,
  () => {
    if (props.listInstrument) {
      state.instrumentList = props.listInstrument;
      props.listInstrument.forEach(el => {
        state.instrumentListId.push(el.id);
      });
    }
  }
);
</script>

<style scoped>
:deep(.base-modal__section__tables) {
  display: grid;
}
:deep(.switch-yui-kit-list) {
  background-color: #f8f9fd;
}
</style>
