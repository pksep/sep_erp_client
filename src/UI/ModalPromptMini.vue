<template>
  <div :data-testid="props.dataTestid">
    <div
      class="mini_modal_background"
      data-testid="ModalPromptMini-Modal-Background"
    ></div>
    <div class="mini-modal" data-testid="ModalPromptMini-Modal-Container">
      <div
        class="cross"
        @click="emits('unmount', false)"
        data-testid="ModalPromptMini-Cross-Container"
      >
        <span data-testid="ModalPromptMini-Span-Text">{{ props.text }}</span>
        <unicon
          name="times"
          fill="gray"
          data-testid="ModalPromptMini-Unicon-Close"
        />
      </div>
      <div
        class="btn-control"
        data-testid="ModalPromptMini-BtnControl-Container"
      >
        <button
          class="btn-small btn-del"
          @click="emits('unmount', false)"
          data-testid="ModalPromptMini-Button-Cancel"
        >
          Отмена
        </button>
        <button
          class="btn-small btn-add"
          @click="emits('unmount', true)"
          data-testid="ModalPromptMini-Button-Confirm"
        >
          Подтвердить
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IModalPromptMiniProps } from '@/UI/interfaces/interfaces';

/**
 * [TemplateDiscovery]:
 * /filebase База файлов
 * [DiscoveryConditions]:
 * Кликнул на "В архив"
 */

const props = withDefaults(defineProps<IModalPromptMiniProps>(), {});
const emits = defineEmits(['unmount']);
</script>

<style scoped>
button {
  width: 47%;
  height: 30px;
}
</style>
