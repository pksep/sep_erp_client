<template>
  <div :data-testid="props.dataTestid">
    <BaseImage
      width="100"
      heigth="100"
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
