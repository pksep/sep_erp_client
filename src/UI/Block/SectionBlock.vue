<template>
  <div class="section-block" :data-testid>
    <div
      v-if="$slots['title']"
      class="section-block__title"
      :data-testid="`${dataTestid}-Title`"
    >
      <slot name="title"></slot>
    </div>

    <slot />
  </div>
</template>

<script setup lang="ts">
import { IDataTestidProp } from '@/utils/types/types';

defineOptions({
  name: 'SectionBlock'
});

withDefaults(defineProps<IDataTestidProp>(), {
  dataTestid: 'SectionBlock'
});
</script>

<style scoped>
.section-block {
  padding: 15px;

  display: flex;
  flex-direction: column;
  gap: 15px;

  border-radius: 5px;

  background-color: var(--surface-overlay);
}
.section-block__title {
  font-size: 18px;
}
</style>
