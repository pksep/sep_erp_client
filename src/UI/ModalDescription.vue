<template>
  <YModal
    :open="state.openModal"
    @close="closeModal"
    class="description__modal right-menu-modal"
  >
    <div class="description__modal__content">
      <div class="modal-content">
        <h3>Примечание</h3>
        <YTextarea readonly maxlength="250" v-model="state.description" />
      </div>
    </div>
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

const props = withDefaults(defineProps<IModalDescriptionProps>(), {});
const state = reactive({
  description: 'Нет Примечания',
  openModal: false
});

const closeModal = () => {
  state.openModal = false;
};
onMounted(() => {
  state.openModal = true;
  if (props.parametrs) state.description = props.parametrs;
});
</script>

<style scoped>
.description__modal {
  width: max-content;

  & .description__modal__content {
    padding: 30px;
    height: 100vh;
    width: 587px;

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
}
</style>
