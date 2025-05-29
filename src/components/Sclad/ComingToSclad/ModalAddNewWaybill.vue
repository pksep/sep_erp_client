<template>
  <WaybillTemplateModal
    :description="state.description"
    :documents="state.documents"
    v-bind="props"
    width="1255px"
    is-edit
    @unmount-close="unmountClose"
    @unmount-unmounted="unmountUnmounted"
    @unmount-end-animation="unmountEndAnimation"
  >
    <template #title>Создать приход</template>

    <template #default> test </template>
  </WaybillTemplateModal>
</template>

<script setup lang="ts">
import {
  IModalAddNewWaybillEmit,
  IModalAddNewWaybillProps
} from '@/components/Sclad/ComingToSclad/interfaces/interfaces';
import WaybillTemplateModal from '@/components/Sclad/ComingToSclad/WaybillTemplateModal.vue';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'ModalAddNewWaybill'
});

const props = defineProps<IModalAddNewWaybillProps>();
const emit = defineEmits<IModalAddNewWaybillEmit>();

const state = reactive<{
  description: string;
  documents: ModelDocuments[];
}>({
  description: '',
  documents: []
});

const unmountClose = (): void => {
  emit('unmount-close');
};

const unmountUnmounted = (): void => {
  emit('unmount-unmounted');
};

const unmountEndAnimation = (): void => {
  emit('unmount-end-animation');
};
</script>

<style scoped></style>
