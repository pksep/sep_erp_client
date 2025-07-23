<template>
  <div class="file-upload" :data-testid="`$FileUpload-${state.id}`">
    <input
      type="file"
      class="file-upload__input"
      :data-testid="`$FileUpload-${state.id}-input`"
      :accept
      :multiple
      @change="handleChange"
    />

    <YIcon
      class="file-upload__icon"
      name="paperClip"
      :data-testid="`$FileUpload-${state.id}-icon`"
    />

    <div
      class="file-upload__text"
      :data-testid="`$FileUpload-${state.id}-text`"
    >
      {{ state.label }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import {
  IFileUploadEmit,
  IFileUploadProps
} from '@/components/FileUpload/interface';
import { reactive, useId } from 'vue';

defineOptions({
  name: 'FileUpload'
});

withDefaults(defineProps<IFileUploadProps>(), {
  multiple: false
});
const emit = defineEmits<IFileUploadEmit>();

const state = reactive<{
  id: string;
  label: string;
}>({
  id: useId(),
  label: 'Прикрепить документ'
});

const handleChange = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  const fileList = input.files;

  if (fileList.length > 0) {
    emit('unmount-change', fileList);
  }
  input.value = '';
};
</script>

<style scoped>
.file-upload {
  position: relative;

  padding: 22px;

  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;

  border-radius: 5px;
  background-color: var(--blue15);
  color: var(--grey4);
}
.file-upload__input {
  appearance: none;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.file-upload__icon {
  stroke-width: 2px;
}

.file-upload__text {
  font-size: 18px;
  font-weight: 700;
}
</style>
