<template>
  <div
    class="right-menu-modal"
    data-testid="ModalDescription-ModalDescription-root"
  >
    <div
      :class="destroyModalLeft"
      @click="closeModal('unmount', state.description)"
      data-testid="ModalDescription-Overlay-Left"
    ></div>
    <div
      :class="destroyModalRight"
      data-testid="ModalDescription-Overlay-Right"
    >
      <div :style="hiddens" data-testid="ModalDescription-Content-Container">
        <h3 data-testid="ModalDescription-Title-Heading">Примечание</h3>
        <textarea
          maxlength="250"
          v-model="state.description"
          data-testid="ModalDescription-Textarea-Description"
        ></textarea>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * /basebuyer База Покупателей
 * [DiscoveryConditions]:
 * Кликнул на  "наименование покупателя" - "Заказы покупателя - Примечание"
 */

import { reactive, onMounted } from 'vue';
import { useModal } from '@/extensions/use-modal';
import { IModalDescriptionProps } from '@/UI/interfaces/interfaces';

const emits = defineEmits(['unmount']);
const { destroyModalLeft, destroyModalRight, hiddens, destroyModalF } =
  useModal(emits);

const props = withDefaults(defineProps<IModalDescriptionProps>(), {});
const state = reactive({
  description: 'Нет Примечания'
});

const closeModal = (emitFunction: string, description) =>
  destroyModalF(emitFunction, description);
onMounted(() => {
  if (props.parametrs) state.description = props.parametrs;
});
</script>
