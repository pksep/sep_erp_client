<template>
  <YDragAndDrop
    class="drag-and-drop"
    :data-testid="props.dataTestid"
    :title="props.title || undefined"
    :type="props.type"
    @file-dropped="fileDropped"
  />

  <input
    ref="filePicker"
    type="file"
    hidden
    :data-testid="`${props.dataTestid}-FilePicker`"
    :multiple="!props.singleFileMode"
    @change="selectFiles"
  />

  <ModalAddFile
    v-if="state.openAddFile"
    :attachment-entity-type="props.attachmentEntityType"
    :data-testid="`${props.dataTestid}-ModalAddFile`"
    :folder-id="state.uploadFolderId"
    :open="state.openAddFile"
    :parametrs="state.docFiles"
    :upload-permission="props.uploadPermission"
    @close="closeModal"
    @unmount="unmount"
  />

  <DropZone
    :drop-position="props.dropPosition"
    :drop-title="props.dropTitle"
    @files-dropped="fileDropped"
  />
</template>

<script setup lang="ts">
import { defineAsyncComponent, reactive, useTemplateRef } from 'vue';
import { FileDropPayload, IFileLoaderProps } from '@/UI/interfaces/interfaces';
import DropZone from '@/UI/DropZone.vue';

const ModalAddFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAddFile.vue')
);

const props = withDefaults(defineProps<IFileLoaderProps>(), {
  dropTitle: 'Загрузить файл',
  title: 'Кликните или перенесите файлы'
});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [] as File[],
  uploadFolderId: undefined as number | undefined,
  openAddFile: false
});

const filePickerRef = useTemplateRef('filePicker');

/** Открывает выбор файлов для внешней кнопки через тот же загрузчик. */
const openFileDialog = (): void => {
  // После закрытия загрузчика его поле выбора больше недоступно.
  if (!filePickerRef.value) return;

  // Сброс позволяет повторно выбрать тот же файл после отмены формы добавления.
  filePickerRef.value.value = '';
  filePickerRef.value.click();
};

/** Передаёт выбранные кнопкой файлы в общий сценарий drag-and-drop. */
const selectFiles = (): void => {
  // Общий обработчик игнорирует пустой выбор и открывает существующую форму.
  fileDropped(filePickerRef.value?.files || null);
};

/** Передаёт результат загрузки родительскому файловому редактору. */
const unmount = (res: any): void => emits('unmount', res);

/**
 * Приводит данные разных загрузчиков к единому массиву файлов.
 *
 * YDragAndDrop передаёт FileList, локальная DropZone — File[], а новые
 * загрузчики могут передавать объект с полем files.
 */
const normalizeDroppedFiles = (payload: FileDropPayload): File[] => {
  // Создаём новый массив, чтобы watcher гарантированно увидел изменение.
  // Извлекаем files из объектного формата события, если он был передан.
  const source =
    payload && !Array.isArray(payload) && 'files' in payload
      ? payload.files
      : payload;

  // Пустое событие не должно открывать модальное окно.
  if (!source) return [];

  // Создаём обычный массив, одинаковый для FileList и File[].
  return Array.from(source);
};

/** Открывает форму добавления сразу после получения непустого списка файлов. */
const fileDropped = (payload: FileDropPayload): void => {
  // Нормализуем формат события до изменения состояния интерфейса.
  const files = normalizeDroppedFiles(payload);

  // Повторный drop не должен менять папку уже открытой формы.
  if (!files.length || state.openAddFile) return;

  // Передаём файлы форме и открываем её в рамках одного пользовательского действия.
  state.docFiles = files;
  // Навигация после открытия формы не должна менять папку назначения.
  state.uploadFolderId = props.folderId;
  state.openAddFile = true;
};

/** Закрывает форму добавления файлов. */
const closeModal = (): void => {
  // Закрытие не удаляет уже переданный родителю результат загрузки.
  state.openAddFile = false;
};

defineExpose({ openFileDialog });
</script>

<style scoped>
.drag-and-drop {
  height: 64px !important;
}

:global(.dnd-yui-kit__label) {
  cursor: pointer;
}

:global(.drag-and-drop svg.icon-yui-kit) {
  width: 20.13px;
}
</style>
