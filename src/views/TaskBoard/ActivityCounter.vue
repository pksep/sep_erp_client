<template>
  <span
    v-if="text != null || count > 0"
    class="activity-counter"
    role="status"
    :aria-label="hint ?? `Непрочитанных изменений: ${count}`"
    :class="{ 'activity-counter--large': large }"
    :style="
      text && text.length > 2
        ? { fontSize: `${Math.min(10, 26 / text.length)}px` }
        : undefined
    "
    :title="hint ?? `Непрочитанных изменений: ${count}`"
  >
    {{ text ?? (count > 9 ? '9+' : count) }}
  </span>
</template>

<script setup lang="ts">
import type { IActivityCounterProps } from './interface/task-activity';

withDefaults(defineProps<IActivityCounterProps>(), { count: 0 });
</script>

<style scoped>
.activity-counter {
  box-sizing: border-box;
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 0;
  border-radius: 50%;
  background: var(--text-link);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  padding: 0;
}

.activity-counter--large {
  width: 32px;
  height: 32px;
  font-size: 14px;
}
</style>
