<template>
  <div class="table__image-div" :data-testid="props.dataTestid">
    <img
      v-if="isImage(props.avaPath)"
      class="table__image"
      :src="PATH_TO_FILE_CDN + props.avaPath"
      :alt="props.avaAlt || 'Enitity Image'"
      :data-testid="`${props.dataTestid}-Image`"
    />
    <img
      v-else
      src="@/assets/img/no-content-middle.png"
      alt="No content"
      :data-testid="`${props.dataTestid}-NoContent`"
    />
  </div>
</template>

<script setup lang="ts">
import { isImage } from '@sep-erp-server/zod-shared';
import { PATH_TO_FILE_CDN } from '@/utils/path';
import type { ITableImageProps } from '@/UI/interfaces/table-image';

const props = withDefaults(defineProps<ITableImageProps>(), {
  dataTestid: 'TableImage'
});
</script>

<style scoped>
div.table__image-div {
  display: flex;
  justify-content: center;
  & img.table__image {
    width: var(--width, 100%);
    height: var(--height, 100%);
    max-width: 100%;
    border-radius: 5px;
  }
}

@media print {
  div.table__image-div img.table__image {
    object-fit: cover;
    width: 86px;
    height: 75px;
  }
}
</style>
