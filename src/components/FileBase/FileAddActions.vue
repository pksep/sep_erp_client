<template>
  <YPopover
    class="file-add-actions"
    :data-testid="`${props.dataTestid}-Actions`"
    :is-show="isMenuOpen"
    @close="closeMenu"
  >
    <template #trigger>
      <YButton
        ref="trigger"
        v-permission-disabled="{ resource: 'files.library', action: 'create' }"
        aria-haspopup="menu"
        aria-label="Добавить файл или папку"
        class="file-add-actions__trigger"
        data-tour-id="BaseFile-AddFile"
        size="small"
        title="Добавить файл или папку"
        :aria-expanded="isMenuOpen"
        :data-testid="props.dataTestid"
        @click.stop="toggleMenu"
        @keydown.esc.stop.prevent="closeMenuAndFocus"
      >
        <YIcon :height="16" :name="IconNameEnum.plus" :width="16" />
      </YButton>
    </template>

    <div
      ref="menu"
      aria-label="Добавить файл или папку"
      class="file-add-actions__menu"
      role="menu"
      :data-testid="`${props.dataTestid}-Menu`"
      @keydown.esc.stop.prevent="closeMenuAndFocus"
    >
      <button
        v-permission-disabled="{ resource: 'files.library', action: 'create' }"
        role="menuitem"
        type="button"
        :data-testid="`${props.dataTestid}-Upload`"
        @click="chooseAction('upload')"
      >
        <YIcon :height="16" :name="IconNameEnum.fileText" :width="16" />
        Загрузить файл
      </button>
      <button
        v-permission-disabled="{ resource: 'files.library', action: 'create' }"
        role="menuitem"
        type="button"
        :data-testid="`${props.dataTestid}-CreateFolder`"
        :disabled="props.canCreateFolder === false"
        @click="chooseAction('createFolder')"
      >
        <YIcon :height="16" :name="IconNameEnum.folder" :width="16" />
        Создать папку
      </button>
    </div>
  </YPopover>
</template>

<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue';
import { Button, IconNameEnum } from '@pksep/yui';
import type {
  IFileAddActionsEmit,
  IFileAddActionsProps,
  TFileAddAction
} from './interfaces/file-add-actions';

const props = withDefaults(defineProps<IFileAddActionsProps>(), {
  dataTestid: 'FileAddActions'
});
const emit = defineEmits<IFileAddActionsEmit>();
const isMenuOpen = ref(false);
const menu = useTemplateRef<HTMLElement>('menu');
const trigger = useTemplateRef<InstanceType<typeof Button>>('trigger');

/** Синхронизирует закрытие с popover при клике за пределами меню. */
const closeMenu = (): void => {
  isMenuOpen.value = false;
};

/** Возвращает фокус на кнопку добавления после Escape. */
const closeMenuAndFocus = (): void => {
  closeMenu();
  trigger.value?.$el.focus();
};

/** Открывает меню и передаёт фокус первому действию. */
const toggleMenu = async (event: MouseEvent | KeyboardEvent): Promise<void> => {
  // YButton дополнительно эмитит keyup Enter после нативного click кнопки.
  if (event instanceof KeyboardEvent) return;

  isMenuOpen.value = !isMenuOpen.value;

  if (!isMenuOpen.value) return;

  // Содержимое popover появляется в teleport после обновления DOM.
  await nextTick();
  menu.value?.querySelector<HTMLButtonElement>('button')?.focus();
};

/** Закрывает меню до открытия выбора файлов или формы создания папки. */
const chooseAction = (action: TFileAddAction): void => {
  if (action === 'createFolder' && props.canCreateFolder === false) return;

  closeMenu();
  emit(action);
};
</script>

<style scoped>
.file-add-actions {
  flex-shrink: 0;
  width: 40px;
  height: 40px;
}

.file-add-actions__trigger {
  justify-content: center;
  width: 40px;
  height: 40px;
  min-height: 40px;
  padding: 0;
}

.file-add-actions__menu {
  display: grid;
  gap: 2px;
  min-width: 178px;
  padding: 5px;
  border-radius: 5px;
  color: var(--text-primary);
  background: var(--surface-overlay);
}

.file-add-actions__menu > button {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 6px;
  border: 0;
  border-radius: 5px;
  color: inherit;
  background: transparent;
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

.file-add-actions__menu > button:hover:not(:disabled) {
  background: var(--action-secondary-hover-bg);
}

.file-add-actions__menu > button:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
}
</style>
