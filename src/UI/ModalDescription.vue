<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="closeModal('unmount', state.description)"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens" class="modal-content">
        <h3>Примечание</h3>
        <YTextarea readonly maxlength="250" v-model="state.description" />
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

<style scoped>
.modal-content {
  padding: 30px;

  & h3 {
    font-weight: 700;
    font-size: 20px;
    line-height: 24.2px;
    letter-spacing: 0;
    margin: 0 0 15px;
  }
}

:deep(.input-yui-kit) {
  --white: var(--blue15);
}

:deep(.content-modal-right-menu) {
  width: 587px;
}
</style>
