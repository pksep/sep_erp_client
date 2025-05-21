<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="modal-description"
    :data-testid="props.dataTestid"
  >
    <h3
      :data-testid="`${props.dataTestid}-Title`"
      class="modal-description__title"
    >
      Примечание
    </h3>
    <YTextarea
      readonly
      autofocus="off"
      class="modal-description__textarea"
      maxlength="250"
      :data-testid="`${props.dataTestid}-Textarea`"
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
  state.openModal = props.openModal ?? true;
});
</script>

<style scoped>
dialog.modal-yui-kit.modal-description {
  width: 30%;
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

fieldset.modal-description__textarea.input-yui-kit
  :deep(textarea.input-yui-kit__input) {
  height: 118px;
  color: var(--text-black);
  font-size: 16px;
}
</style>
