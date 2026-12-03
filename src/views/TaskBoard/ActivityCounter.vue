<template>
  <RoundCounter
    v-if="count > 0"
    class="activity-counter"
    role="status"
    :aria-label="`Непрочитанных изменений: ${count}`"
    :class="{ 'activity-counter--large': large }"
    :title="`Непрочитанных изменений: ${count}`"
  >
    {{ count > 9 ? '9+' : count }}
  </RoundCounter>
</template>

<script setup lang="ts">
import type { IActivityCounterProps } from './interface/task-activity';
import RoundCounter from '@/UI/RoundCounter.vue';

defineProps<IActivityCounterProps>();
</script>

<style scoped>
.activity-counter {
  width: 18px;
  height: 18px;
  border: 0;
  padding: 0;
}

.activity-counter--large {
  width: 32px;
  height: 32px;
  font-size: 14px;
}
</style>
