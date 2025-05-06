<template>
  <YDragAndDrop
    @file-dropped="fileDropped"
    :title="props.title || undefined"
    class="drag-and-drop"
    :data-testid="props.dataTestid"
  />
  <ModalAddFile
    v-if="state.keyWhenModalGenerate"
    :parametrs="state.docFiles"
    @unmount="unmount"
    :key="state.keyWhenModalGenerate"
    :data-testid="`${props.dataTestid}-ModalAddFile-${state.keyWhenModalGenerate}`"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import { reactive, watch } from 'vue';
import { IDragDropFileProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IDragDropFileProps>(), {});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: 0
});

const unmount = res => emits('unmount', res);

const fileDropped = data => (state.docFiles = [...data]);

watch(
  () => state.docFiles,
  () => {
    state.keyWhenModalGenerate = random(10, 999);
  }
);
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
