<template>
  <button class="icon-button">
    <slot>
      <YIcon
        class="icon-button__icon"
        :height="props.height"
        :name="props.name"
        :width="props.width"
      />
    </slot>
  </button>
</template>

<script setup lang="ts">
import { IIconButtonProps } from '@/UI/Button/interface';

defineOptions({
  name: 'IconButton'
});

const props = withDefaults(defineProps<IIconButtonProps>(), {
  name: 'delete-small',
  disabled: false,
  width: 24,
  height: 24
});
</script>

<style scoped>
.icon-button {
  color: var(--status-error);
}

.icon-button:disabled {
  color: var(--border-table);
}

.icon-button__icon {
}
</style>
