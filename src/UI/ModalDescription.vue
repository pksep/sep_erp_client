<template>
  <div class="right-menu-modal">
    <div
      :class="destroyModalLeft"
      @click="closeModal('unmount', state.description)"
    ></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Примечание</h3>
        <textarea maxlength="250" v-model="state.description"></textarea>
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

import { reactive, defineEmits, onMounted } from 'vue';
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
