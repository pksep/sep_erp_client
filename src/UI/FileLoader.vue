<template>
  <YDragAndDrop
    class="drag-and-drop"
    :data-testid="props.dataTestid"
    :title="props.title || undefined"
    :type="props.type"
    @file-dropped="fileDropped"
  />

  <ModalAddFile
    v-if="state.openAddFile"
    :attachment-entity-type="props.attachmentEntityType"
    :data-testid="`${props.dataTestid}-ModalAddFile`"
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
import { defineAsyncComponent, reactive, watch } from 'vue';
import { IFileLoaderProps } from '@/UI/interfaces/interfaces';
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
  openAddFile: false
});

/** Передаёт результат загрузки родительскому файловому редактору. */
const unmount = (res: any): void => emits('unmount', res);

/** Открывает подготовку файлов после выбора или drag-and-drop. */
const fileDropped = (data: File[]): void => {
  // Создаём новый массив, чтобы watcher гарантированно увидел изменение.
  state.docFiles = [...data];
};

watch(
  () => state.docFiles,
  () => {
    if (state.docFiles.length) state.openAddFile = true;
  }
);

const closeModal = (): void => {
  // Закрытие не удаляет уже переданный родителю результат загрузки.
  state.openAddFile = false;
};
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
