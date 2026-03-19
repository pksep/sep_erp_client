<template>
  <main class="base-page" :data-testid="props.dataTestid">
    <div class="base-page__content">
      <BaseTitle
        v-if="$slots.title"
        class="base-page__title"
        data-tour-id="BasePage-Title"
        :data-testid="`${props.dataTestid}-Title`"
        @unmount-support="props.onUnmountSupport"
      >
        <slot name="title" />
      </BaseTitle>
      <slot />
    </div>
  </main>
</template>

<script setup lang="ts">
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import type { IBasePageEmit, IBasePageProps } from './interfaces/interfaces';

const props = withDefaults(defineProps<IBasePageProps>(), {
  dataTestid: 'BasePage'
});

defineEmits<IBasePageEmit>();

defineOptions({
  name: 'BasePage'
});
</script>

<style scoped>
.base-page {
  width: 100%;
  gap: 15px;
}

.base-page__title {
  padding: 10px 0 15px 0;
}
</style>
