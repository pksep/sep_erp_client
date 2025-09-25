<template>
  <div :data-testid="props.dataTestid">
    <BaseImage
      style="width: 100px; height: 100px"
      :src="props.documentPath"
      alt=""
      data-testid="AvaTable-Images-documents"
    />
  </div>
</template>

<script lang="ts" setup>
import BaseImage from '@/UI/Files/BaseImage.vue';
import { IAvaTableProps } from './interfaces/ava-table';

const props = withDefaults(defineProps<IAvaTableProps>(), {});
</script>
