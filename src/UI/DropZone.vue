<template>
  <Transition name="drag">
    <div
      v-if="state.dragging"
      class="drag-overlay"
      :class="{
        'drag-overlay-left': props.dropPosition === 'left',
        'drag-overlay-right': props.dropPosition === 'right'
      }"
      @dragleave="handleDragLeave"
      @dragover.prevent
      @drop.prevent="handleDrop"
    >
      {{ props.dropTitle }}
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { reactive, onMounted, onUnmounted } from 'vue';
import { IDropZoneProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IDropZoneProps>(), {
  dropTitle: 'Загрузить файл'
});
const emits = defineEmits<{
  (e: 'files-dropped', files: File[]): void;
}>();

const state = reactive({
  dragging: false
});

/** Проверяет наличие файлов независимо от порядка типов в DragEvent. */
const hasDraggedFiles = (dataTransfer: DataTransfer | null): boolean => {
  // В разных браузерах Files может находиться на любой позиции списка типов.
  return Array.from(dataTransfer?.types || []).includes('Files');
};

/** Завершает перенос и передаёт выбранные файлы родительскому загрузчику. */
const handleDrop = (e: DragEvent): void => {
  // Не разрешаем браузеру самостоятельно открыть перетаскиваемый файл.
  e.preventDefault();
  state.dragging = false;

  // Без DataTransfer получить файлы из события невозможно.
  if (!e.dataTransfer) return;

  // Преобразуем FileList в обычный массив для единого контракта компонента.
  const files = Array.from(e.dataTransfer.files);

  // Пустой drop не должен открывать форму добавления.
  if (files.length) emits('files-dropped', files);
};

const handleWindowDrop = (e: DragEvent): void => {
  e.preventDefault();
  state.dragging = false;
};

const handleWindowDragover = (e: DragEvent): void => {
  e.preventDefault();
};

const handleWindowDragEnter = (e: DragEvent): void => {
  // Разрешаем обработать перенос внутри приложения.
  e.preventDefault();

  // Показываем зону для файлов при любой позиции Files в списке типов.
  if (hasDraggedFiles(e.dataTransfer)) {
    state.dragging = true;
  }
};

const handleWindowDragLeave = (e: DragEvent): void => {
  if (e.clientX === 0 && e.clientY === 0) {
    state.dragging = false;
  }
};

const handleWindowDragEnd = (): void => {
  state.dragging = false;
};

const handleDragLeave = (e: DragEvent): void => {
  if (e.clientX === 0 && e.clientY === 0) state.dragging = false;
};

onMounted(() => {
  window.addEventListener('dragenter', handleWindowDragEnter);
  window.addEventListener('dragover', handleWindowDragover);
  window.addEventListener('drop', handleWindowDrop);
  window.addEventListener('dragleave', handleWindowDragLeave);
  window.addEventListener('dragend', handleWindowDragEnd);
});

onUnmounted(() => {
  window.removeEventListener('dragenter', handleWindowDragEnter);
  window.removeEventListener('dragover', handleWindowDragover);
  window.removeEventListener('drop', handleWindowDrop);
  window.removeEventListener('dragleave', handleWindowDragLeave);
  window.removeEventListener('dragend', handleWindowDragEnd);
});
</script>

<style scoped>
.drag-overlay {
  position: fixed;
  margin: 10px;
  padding-top: 25vh;
  inset: 0;
  backdrop-filter: blur(20px);
  display: flex;
  justify-content: center;
  z-index: 9999;
  border: 4px dashed var(--text-brand);
  background-color: #4a83e01a;
  color: var(--text-secondary);
  font-weight: 700;
  font-size: 30px;
}

.drag-overlay-left {
  width: calc(50% - 15px);
}

.drag-overlay-right {
  width: calc(50% - 15px);
  margin-left: calc(50% + 5px);
}

/* Transition classes */
.drag-enter-active,
.drag-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}
.drag-enter-from,
.drag-leave-to {
  opacity: 0;
  transform: scale(0.98);
}
.drag-enter-to,
.drag-leave-from {
  opacity: 1;
  transform: scale(1);
}
</style>
