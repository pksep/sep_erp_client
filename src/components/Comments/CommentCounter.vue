<template>
  <span
    class="comment-counter"
    role="img"
    :aria-label="`Комментарии: ${total}, новых: ${unread}`"
  >
    <YIcon
      color="var(--text-secondary)"
      name="message"
      :height="16"
      :width="16"
    />
    <span class="comment-counter__total">{{ total }}</span>
    <YBadges v-if="unread > 0" type="blue" :text="`+${unread}`" />
  </span>
</template>

<script setup lang="ts">
import type { ICommentCounter } from './interfaces/comment-counter';

defineProps<ICommentCounter>();
</script>

<style scoped>
.comment-counter {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: 5px;
  white-space: nowrap;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
}
</style>
