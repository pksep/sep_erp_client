<template>
  <YAvatar
    alt="avatar"
    class="avatar"
    :default-image="DEFAULT_AVATAR"
    :url="image"
  />
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { IAvatarProps } from './interface';
import useFile from '@/extensions/file/use-file';
import { DEFAULT_AVATAR } from '@/utils/path';
import systemAvatarUrl from '@/assets/img/avatar_system.svg';

const { getCachedFileUrl, getLoadFile } = useFile();

const image = ref<string | null>(null);

const props = withDefaults(defineProps<IAvatarProps>(), {
  width: 35,
  editable: false
});

watch(
  () => props.src,
  async src => {
    if (props.editable) {
      image.value = src;
      return;
    }
    if (src === 'system') {
      image.value = systemAvatarUrl;
      return;
    }

    if (src) {
      const cachedUrl = getCachedFileUrl(src, 'img');

      if (cachedUrl) {
        image.value = cachedUrl;
        return;
      }

      const res = await getLoadFile(src, 'img');

      // Не применяем устаревший ответ, если URL изменился во время HEAD-запроса.
      if (props.src !== src) {
        return;
      }

      image.value = res;
    } else {
      image.value = null;
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.avatar {
  --size-avatar: calc(35px / 2);
}
</style>
