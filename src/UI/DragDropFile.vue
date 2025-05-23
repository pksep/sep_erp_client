<template>
  <YDragAndDrop
    @file-dropped="fileDropped"
    :title="props.title || undefined"
    class="drag-and-drop"
    :data-testid="props.dataTestid"
  />
  <ModalAddFile
    v-if="state.openModal"
    :parametrs="state.docFiles"
    @unmount="unmount"
    @close="closeModal"
    :data-testid="`${props.dataTestid}-ModalAddFile`"
  />
</template>

<script setup lang="ts">
import ModalAddFile from '@/components/FileBase/ModalAddFile.vue';
import { reactive } from 'vue';
import { IDragDropFileProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IDragDropFileProps>(), {});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [],
  openModal: false
});

const unmount = res => {
  emits('unmount', res);
  closeModal();
};

const closeModal = (): void => {
  state.openModal = false;
};

const fileDropped = data => {
  state.openModal = true;
  state.docFiles = [...data];
};
</script>

<style scoped>
[v-cloak] {
  display: none;
}

:global(.dnd-yui-kit__label) {
  cursor: pointer;
}

:global(.drag-and-drop svg.icon-yui-kit) {
  width: 20.13px;
}
</style>
