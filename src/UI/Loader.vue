<template>
  <YDialog
    v-if="props.page || !isLoading"
    class="loader"
    height="185px"
    width="185px"
    no-close
    open
  >
    <YLoader />
  </YDialog>
</template>
<script setup lang="ts">
import usePageLoader from '@/extensions/loader/use-page-loader';
import type { ILoaderProps } from '@/UI/interfaces/loader';

const props = defineProps<ILoaderProps>();
const { isLoading } = usePageLoader();

// Во время общей загрузки локальные Loader сохраняют состояние без второго диалога.
</script>
