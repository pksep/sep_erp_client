<template>
  <YAvatar
    class="avatar"
    is-icon
    :url="props.src ? PATH_TO_FILE_CDN + props.src : null"
    alt="avatar"
    :style="{ '--size-avatar': props.width ? props.width + 'px' : '35px' }"
  />
</template>

<script lang="ts" setup>
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { IAvatarProps } from './interface';

const props = withDefaults(defineProps<IAvatarProps>(), {
  width: 35
});
</script>
