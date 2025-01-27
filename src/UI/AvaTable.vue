<template>
  <div data-testid="AvaTable-Images-root">
    <img
      v-if="props.documentPath"
      width="100"
      height="100"
      :src="state.cdn + props.documentPath"
      alt=""
      data-testid="AvaTable-Images-documents"
    />
    <img
      v-else
      width="100"
      height="100"
      src="@/assets/img/not_fount_img.jpg"
      alt=""
      data-testid="AvaTable-Images-NotFound"
    />
  </div>
</template>

<script lang="ts" setup>
import { PATH_TO_FILE_CDN } from '@/utils/path';
import { reactive } from 'vue';
import { IAvaTableProps } from './interfaces/ava-table';

const props = withDefaults(defineProps<IAvaTableProps>(), {});

const state = reactive({
  cdn: PATH_TO_FILE_CDN
});
</script>
