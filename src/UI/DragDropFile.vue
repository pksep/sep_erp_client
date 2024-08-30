<template>
  <div
    class="pointer-files-to-add"
    @dragover="dragover"
    @dragleave="dragleave"
    @drop="drop"
  >
    <label for="docsFileSelected">
      <YIcon name="paperClip" stroke-width="2" />
      Кликните или перенесите файлы
    </label>
    <input
      id="docsFileSelected"
      @change="e => addDock()"
      type="file"
      style="display: none"
      required
      :multiple="!props.is_one"
      ref="fileRef"
    />
  </div>
  <ModalAddFile
    :parametrs="state.docFiles"
    v-if="state.keyWhenModalGenerate"
    @unmount="unmount"
    :return_files="'push'"
    :typeGetFile="props.typeGetFile"
    :key="state.keyWhenModalGenerate"
  />
</template>

<script setup lang="ts">
import { random } from 'lodash';
import ModalAddFile from '@/components/FileBase/ModalAddFile';
import { reactive, ref } from 'vue';
import { IDragDropFileProps } from '@/UI/interfaces/interfaces';

const props = withDefaults(defineProps<IDragDropFileProps>(), {});
const emits = defineEmits(['unmount']);

const state = reactive({
  docFiles: [],
  keyWhenModalGenerate: 0
});

const fileRef = ref(null);

const onChange = () => (state.docFiles = [...fileRef.value.files]);

const unmount = res => emits('unmount', res);

const dragover = event => {
  event.preventDefault();
  const label = event.currentTarget.children[0];
  if (!label.classList.contains('hover_files'))
    label.classList.add('hover_files');
};

const dragleave = event => {
  event.currentTarget.children[0].classList.remove('hover_files');
};

const drop = event => {
  event.preventDefault();
  fileRef.value.files = event.dataTransfer.files;
  addDock();
  event.currentTarget.children[0].classList.remove('hover_files');
};

const addDock = () => {
  onChange();
  state.keyWhenModalGenerate = random(10, 999);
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

.pointer-files-to-add {
  background: white;
  border-radius: 5px;
}

label,
.pointer-files-to-add {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  text-align: center;
  margin-top: 16px;
}

label {
  border: none;
  border-radius: none;
  font-size: 20px;
  color: #a6a3ad;
  svg {
    margin-right: 10px;
  }
}
</style>
