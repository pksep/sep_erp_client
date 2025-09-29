<template>
  <div class="avatar-block" data-testid="AvatarBlock">
    <div class="avatar-block__content" data-testid="AvatarBlock-Content">
      <template v-if="url && state.isAvalibleImg">
        <BaseImage :src="state.formatedUrl" />
      </template>

      <YIcon
        v-else
        name="profile"
        :width="110"
        :height="110"
        class="avatar-block__icon"
        data-testid="AvatarBlock-Icon"
      />
    </div>

    <div
      v-if="isEdit"
      class="avatar-block__edit"
      data-testid="AvatarBlock-Edit"
    >
      <input
        type="file"
        class="avatar-block__input"
        accept=".jpg, .png, .webp, .jpeg"
        @change="handleEdit"
      />
      <YIcon
        name="paint"
        class="avatar-block__edit-icon"
        data-testid="AvatarBlock-Edit-Icon"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IAvatarBlockEmit,
  IAvatarBlockProps
} from '@/components/Users/interfaces/interfaces';
import useFile from '@/extensions/file/use-file';
import BaseImage from '@/UI/Files/BaseImage.vue';
import { computed, ComputedRef, reactive, watch } from 'vue';

defineOptions({
  name: 'AvatarBlock'
});

const { getLoadFile } = useFile();

const props = defineProps<IAvatarBlockProps>();
const emit = defineEmits<IAvatarBlockEmit>();

const state = reactive<{
  formatedUrl: ComputedRef<string>;
  isAvalibleImg: boolean;
}>({
  formatedUrl: computed(() => {
    if (props.url.split(':')[0] === 'blob') return props.url;
    const fullPath = props.url;
    return fullPath;
  }),
  isAvalibleImg: false
});

const getAvailableImg = async (): Promise<void> => {
  const img = new Image();
  if (state.formatedUrl.split(':')[0] === 'blob') {
    img.src = state.formatedUrl;
  } else {
    const response = await getLoadFile(state.formatedUrl);

    if (response) {
      img.src = response.url;
    }
  }

  img.onload = () => (state.isAvalibleImg = true);
  img.onerror = () => (state.isAvalibleImg = false);
};

watch(
  () => props.url,
  newUrl => {
    if (newUrl) {
      getAvailableImg();
    }
  },
  { immediate: true }
);

const handleEdit = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const fileList = input.files;

  if (fileList.length > 0) {
    emit('unmount-edit', fileList[0]);
  }
  input.value = '';
};
</script>

<style scoped>
.avatar-block__content,
.avatar-block__edit {
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-block {
  --width: 201px;
  position: relative;
}

.avatar-block__content {
  height: var(--width);
  width: var(--width);
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid var(--blue1);
  background-color: var(--grey1);
}
.avatar-block__picture {
  margin: 0;
  width: 100%;
  height: 100%;
}

.avatar-block__icon {
  color: var(--grey6);
}

.avatar-block__edit {
  --width: 45.35px;
  position: absolute;
  top: 0;
  right: 12.65px;
  z-index: 1;
  width: var(--width);
  height: var(--width);

  border-radius: 50%;
  background-color: var(--blue15);
  color: var(--grey6);

  cursor: pointer;
  overflow: hidden;
}

.avatar-block__edit-icon {
  transition: all 0.2s ease;
}

.avatar-block__edit:hover {
  color: var(--blue1);
}

.avatar-block__input {
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  appearance: none;
  opacity: 0;
  cursor: pointer;
}
</style>
