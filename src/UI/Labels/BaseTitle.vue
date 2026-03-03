<template>
  <div class="base-title" :data-testid>
    <h3 class="base-title__title" :data-testid="`${dataTestid}-Name`">
      <slot />
    </h3>

    <YIcon
      v-if="props.onUnmountSupport"
      class="base-title__icon"
      height="24"
      name="support"
      width="24"
      :data-testid="`${dataTestid}-Icon`"
      @click="$emit('unmount-support')"
    />
  </div>
</template>

<script setup lang="ts">
import {
  IBaseTitleEmit,
  IBaseTitleProps
} from '@/UI/Labels/interface/interface';

defineOptions({
  name: 'BaseTitle'
});

const props = withDefaults(defineProps<IBaseTitleProps>(), {
  dataTestid: 'BaseTitle'
});

defineEmits<IBaseTitleEmit>();
</script>

<style scoped>
.base-title {
  display: flex;
  align-items: center;
  gap: 5px;
}

.base-title__title {
  margin: 0;
  font-size: var(--base-title-font-size, 18px);
  font-weight: 400;
  line-height: 100%;
  letter-spacing: 0;
  color: #181818;
}

.base-title__icon {
  color: var(--primary-color);
  transition: all 0.2s ease;
  cursor: pointer;
}

.base-title__icon:hover,
.base-title__icon:active {
  color: var(--primary-pressed-color);
}
</style>
