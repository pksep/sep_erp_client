<template>
  <TemplateItemModal
    :description="state.description"
    :documents="state.documents"
    v-bind="props"
    width="1255px"
    is-edit
    class="modal-add-provider-order-supply"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-unmounted="unmountUnmounted"
    @unmount-description="unmountDescription"
    @unmount-documents="unmountDocuments"
  >
    <template #title> Создание заказа поставщика </template>
    <div class="modal-add-provider-order-supply__main"></div>
  </TemplateItemModal>
</template>

<script setup lang="ts">
import { IYModal, IYModalEmit } from '@/UI/interfaces/interfaces';
import TemplateItemModal from '@/UI/Modal/TemplateItemModal.vue';
import { ModelDocuments } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';

defineOptions({
  name: 'ModalAddProviderOrderSupply'
});

const props = defineProps<IYModal>();
const emit = defineEmits<IYModalEmit>();

const state = reactive<{ description: string; documents: ModelDocuments[] }>({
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

const unmountDescription = (description: string): void => {
  state.description = description;
};

const unmountDocuments = (documents: ModelDocuments[]): void => {
  state.documents = documents;
};
</script>

<style scoped></style>
