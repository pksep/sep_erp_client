<template>
  <YModal :open="state.openModal" @close="closeModal" class="modal-description">
    <h3 class="modal-description__title">Примечание</h3>
    <YTextarea
      disabled
      class="initial modal-description__textarea"
      maxlength="250"
      v-model="state.description"
    />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basebuyer База Покупателей
 * [DiscoveryConditions]:
 * Кликнул на  "наименование покупателя" - "Заказы покупателя - Примечание"
 */

import { reactive, onMounted } from 'vue';
import { IModalDescriptionProps } from '@/UI/interfaces/interfaces';

const emits = defineEmits(['close']);

const props = withDefaults(defineProps<IModalDescriptionProps>(), {});
const state = reactive({
  description: 'Нет Примечания',
  openModal: false
});

const closeModal = () => {
  state.openModal = false;
  setTimeout(() => emits('close'), 100);
};

onMounted(() => {
  state.openModal = true;
  if (props.parametrs) state.description = props.parametrs;
  state.openModal = props.openModal;
});
</script>

<style scoped>
dialog.modal-yui-kit.modal-description {
  display: grid;
  min-height: 100vh;
  width: 30.87%;
  z-index: 10;
  padding: 30px;
  border-top-left-radius: 10px;
  border-bottom-left-radius: 10px;
}

.modal-description__title {
  font-size: 20px;
  margin-bottom: 15px;
  margin-top: 0;
  font-weight: bold;
}

.modal-description__textarea.input-yui-kit:disabled {
  & :deep(.input-yui-kit__input) {
    background-color: var(--blue15);
    color: var(--text-black);
  }
}

fieldset.modal-description__textarea.input-yui-kit
  :deep(textarea.input-yui-kit__input) {
  height: 118px;
}
</style>
