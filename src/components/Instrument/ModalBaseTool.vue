<template>
  <BaseModal
    v-model="state.instrumentList"
    title="Добавление Инструмента"
    :data-testid="props.dataTestid"
    :get-one="props.getOne"
    :is-disabled-add="state.isDisabled"
    :list="state.instrumentList"
    :open-modal="props.open"
    @response="response"
    @unmount="closeModal"
    data-tour-id="ModalBaseTool-Main"
    @unmount-support="startThisTour"
  >
    <TableInstrumentList
      no-filter
      :instance-type-index="props.typeInstrument"
      @unmount-set="unmountSetAttachment"
    />
  </BaseModal>
</template>
<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalBaseToolTour } from './modal-base-tool.tour';
import { watch, reactive } from 'vue';
import BaseModal from '@/layouts/BaseModal.vue';
import TableInstrumentList from './TableInstrumentList.vue';
import type { IModalBaseToolProps } from '@/components/Instrument/interfaces/interfaces';
import { ModelInstrument } from '@pksep/zod-shared';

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

const { startThisTour } = useTour('modal-base-tool-tour', modalBaseToolTour);
</script>

<style scoped>
:deep(.base-modal__section__tables) {
  display: grid;
}
</style>
