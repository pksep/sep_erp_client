<template>
  <BaseImage
    :key="source ?? 'empty'"
    :alt="props.alt"
    :data-testid="props.dataTestid"
    :revoke-object-url="props.revokeObjectUrl"
    :scrolled-element="props.scrolledElement"
    :src="source"
    @error="handleError"
  />
</template>

<script setup lang="ts">
import BaseImage from './BaseImage.vue';
import type { ITableImagePreviewProps } from '@/UI/interfaces/table-image';
import { useTableImageSource } from '@/extensions/file/use-table-image-source';

const props = withDefaults(defineProps<ITableImagePreviewProps>(), {
  revokeObjectUrl: true
});
const { source, handleError } = useTableImageSource(
  () => props.src,
  () => props.thumbnailPath
);
</script>
