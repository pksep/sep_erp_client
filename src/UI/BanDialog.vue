<template>
  <YDialog
    :open="state.banDialogOpen"
    width="492px"
    class="dialog-ban"
    @close="cancel"
    :data-testid="props.dataTestid"
  >
    <h3 class="dialog-ban__title" :data-testid="`${props.dataTestid}-Title`">
      Архив
    </h3>
    <span class="dialog-ban__text" :data-testid="`${props.dataTestid}-Text`">
      <slot name="text">
        Вы уверены, что хотите {{ state.actionWord }} "{{ props.name }}"?
      </slot>
    </span>
    <div
      class="dialog-ban__buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        size="small"
        type="secondary"
        @click="cancel"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
      >
        Нет
      </YButton>
      <YButton
        size="small"
        type="primary"
        @click="ban"
        :data-testid="`${props.dataTestid}-Buttons-Ban`"
      >
        Да
      </YButton>
    </div>
  </YDialog>
</template>

<script setup lang="ts">
import { reactive, watch, onMounted } from 'vue';
import type { IBanDialogProps } from './interfaces/interfaces';

const emits = defineEmits(['ban', 'cancel']);

const props = withDefaults(defineProps<IBanDialogProps>(), {
  dialogOpen: false,
  actionWord: 'перенести в архив'
});

const state = reactive({
  banDialogOpen: props.dialogOpen,
  actionWord: props.actionWord
});

watch(
  () => props.dialogOpen,
  () => {
    state.banDialogOpen = props.dialogOpen;
  }
);

watch(
  () => props.actionWord,
  () => {
    state.actionWord = props.actionWord;
  }
);

const cancel = (): void => {
  state.banDialogOpen = false;
  emits('cancel', state.banDialogOpen);
};

const ban = (): void => {
  emits('ban');
  cancel();
};

onMounted(() => {
  state.banDialogOpen = props.dialogOpen ?? true;
});
</script>

<style scoped>
.dialog-ban {
  background: var(--white) !important;
}

:global(.dialog-ban > .dialog-yui-kit__dialog-content) {
  flex-direction: column;
  gap: 20px;
  padding: 20px !important;
}

.dialog-ban__buttons {
  display: grid;
  grid-auto-flow: column;
  margin-top: 5px;
  gap: 10px;
}

.dialog-ban__buttons .button-yui-kit {
  display: grid;
  justify-items: center;
  width: 170px;
  height: 35px;
  padding: 9px 13px;
  &:first-child {
    --blue1: #181818;
  }
}

.dialog-ban__title {
  font-weight: bold;
  font-size: 20px;
  margin: 0;
}

.dialog-ban__text {
  color: var(--text-grey);
  text-align: center;
  font-weight: bold;
  font-size: 14px;
}
</style>
