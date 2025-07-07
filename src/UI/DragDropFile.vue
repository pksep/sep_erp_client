<template>
  <YDragAndDrop
    @file-dropped="fileDropped"
    :title="props.title || undefined"
    class="drag-and-drop"
    :data-testid="props.dataTestid"
  />
  <ModalAddFile
    ref="modalRef"
    :open="state.openAddFile"
    :parametrs="state.docFiles"
    @unmount="unmount"
    @close="closeModal"
    :data-testid="`${props.dataTestid}-ModalAddFile`"
  />
</template>

<script setup lang="ts">
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import { reactive, watch } from 'vue';
import { IDragDropFileProps } from '@/UI/interfaces/interfaces';
import { useTemplateRef } from 'vue';

const props = withDefaults(defineProps<IDragDropFileProps>(), {});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [],
  openAddFile: false
});

const modalRef = useTemplateRef('modalRef');

const unmount = res => emits('unmount', res);

const fileDropped = data => (state.docFiles = [...data]);

watch(
  () => state.docFiles,
  () => {
    state.openAddFile = true;
  }
);

const closeModal = (): void => {
  console.log('ref', modalRef.value);
  state.openAddFile = false;
};
</script>

<style scoped>
[v-cloak] {
  display: none;
}

.main {
  width: 700px;
  height: 300px;
  margin: 200px;
}

.hover_files {
  background: rgb(110, 110, 110);
  color: black;
}

:global(.dnd-yui-kit__label) {
  cursor: pointer;
}

:global(.drag-and-drop svg.icon-yui-kit) {
  width: 20.13px;
}
</style>
