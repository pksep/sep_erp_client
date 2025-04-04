<template>
  <div class="avatar-block" data-testId="AvatarBlock">
    <div class="avatar-block__content" data-testId="AvatarBlock-Content">
      <img
        v-if="url && isAvalibleImg"
        class="avatar-block__picture"
        :src="formatedUrl"
        :alt
        data-testId="AvatarBlock-Picture"
      />

      <YIcon
        v-else
        name="profile"
        :width="110"
        :height="110"
        class="avatar-block__icon"
        data-testId="AvatarBlock-Icon"
      />
    </div>

    <div
      v-if="isEdit"
      class="avatar-block__edit"
      data-testId="AvatarBlock-Edit"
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
        data-testId="AvatarBlock-Edit-Icon"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  IAvatarBlockEmit,
  IAvatarBlockProps
} from '@/components/Users/interfaces/interfaces';
import PATH_TO_SERVER from '@/utils/path';
import { computed, ref, watch } from 'vue';

defineOptions({
  name: 'AvatarBlock'
});

const props = defineProps<IAvatarBlockProps>();
const emit = defineEmits<IAvatarBlockEmit>();

const formatedUrl = computed(() => {
  if (props.url.split(':')[0] === 'blob') return props.url;
  const fullPath = props.url.includes(PATH_TO_SERVER)
    ? props.url
    : `${PATH_TO_SERVER}${props.url}`;
  return fullPath;
});

const isAvalibleImg = ref<boolean>(false);

const getAvailableImg = (): void => {
  const img = new Image();
  img.src = formatedUrl.value;

  img.onload = () => (isAvalibleImg.value = true);
  img.onerror = () => (isAvalibleImg.value = false);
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
