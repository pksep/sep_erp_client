<template>
  <div
    class="dnd-yui-kit"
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
  if (!label.classList.contains('active'))
    label.classList.add('active');
};

const dragleave = event => {
  event.currentTarget.children[0].classList.remove('active');
};

const drop = event => {
  event.preventDefault();
  fileRef.value.files = event.dataTransfer.files;
  addDock();
  event.currentTarget.children[0].classList.remove('active');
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

.dnd-yui-kit {
  background: white;
  border-radius: 5px;
}

label,
.dnd-yui-kit {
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

.dnd-yui-kit:hover {
  border: 1px solid #77A6FF;
}


.dnd-yui-kit.active > label {
    color: #77A6FF;
}

</style>
