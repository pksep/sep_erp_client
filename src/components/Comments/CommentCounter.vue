<template>
  <span
    class="comment-counter"
    role="img"
    :aria-label="
      unreadOnly
        ? `Новых комментариев: ${unread}`
        : `Комментарии: ${total}, новых: ${unread}`
    "
  >
    <YIcon
      color="var(--text-secondary)"
      name="message"
      :height="16"
      :width="16"
    />
    <span v-if="!unreadOnly" class="comment-counter__total">{{ total }}</span>
    <span v-if="unread > 0" class="comment-counter__unread">+{{ unread }}</span>
  </span>
</template>

<script setup lang="ts">
import type { ICommentCounterProps } from './interfaces/comment-counter';

defineProps<ICommentCounterProps>();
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

.comment-counter__unread {
  color: var(--text-brand);
}
</style>
