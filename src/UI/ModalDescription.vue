<template>
  <ModalRight
    v-bind="props"
    class="modal-description"
    width="587px"
    @close="closeModal"
  >
    <template #title>Примечание</template>
    <YTextarea
      v-model="state.description"
      autofocus="off"
      class="modal-description__textarea"
      maxlength="250"
      readonly
      :data-testid="`${props.dataTestid}-Textarea`"
    />
  </ModalRight>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basebuyer База Покупателей
 * [DiscoveryConditions]:
 * Кликнул на  "наименование покупателя" - "Заказы покупателя - Примечание"
 */

import { reactive, watch } from 'vue';
import {
  IModalDescriptionEmit,
  IModalDescriptionProps
} from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { onUnmounted } from 'vue';

const emits = defineEmits<IModalDescriptionEmit>();

const props = withDefaults(defineProps<IModalDescriptionProps>(), {});
const state = reactive({
  description: 'Нет примечания'
});

const closeModal = () => {
  emits('unmount-close');
};

watch(
  () => props.open,
  () => {
    if (props.parametrs) state.description = props.parametrs;
  }
);

onUnmounted(() => {
  state.description = null;
});
</script>

<style scoped>
.modal-description__title {
  font-size: 20px;

  font-weight: bold;
}

fieldset.modal-description__textarea.input-yui-kit
  :deep(textarea.input-yui-kit__input) {
  height: 118px;
  color: var(--text-black);
  font-size: 16px;
}
</style>
