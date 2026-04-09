<template>
  <div
    :class="{
      'modal-notification': true,
      'modal-notification--unread': !notification.isRead
    }"
  >
    <div class="modal-notification-info">
      <div class="modal-notification-info__left">
        <div class="modal-notification-avatar">
          <Avatar
            alt="avatar"
            class="modal-notification-avatar-img"
            :src="
              notification.isSystem ? 'system' : notification.userInfo?.avatar
            "
          />
        </div>
        <div class="modal-notification-author">
          <span class="modal-notification-author-name">{{
            notification.isSystem
              ? `Системное`
              : formatUserName(notification.userInfo?.name)
          }}</span>
        </div>
      </div>
      <div class="modal-notification-info__right">
        <div class="modal-notification-date">
          <span class="modal-notification-date-text">{{
            formatDate(notification.createdAt)
          }}</span>
        </div>
      </div>
    </div>

    <div class="modal-notification-content">
      <div class="modal-notification-title">
        <YTooltip
          position="top-left"
          :hint="EVENT_LABELS[notification.event] || ''"
        >
          <img
            class="modal-notification-icon"
            :class="`modal-notification-icon--${notification.event}`"
            :name="getIconUrl(notification.event)"
          />
        </YTooltip>
        <span
          v-html="notification.title"
          class="modal-notification-title-text"
          :class="`modal-notification-title-text--${notification.event}`"
          @click="handleTitleClick"
        ></span>
      </div>
      <div class="modal-notification-description">
        <p
          v-html="notification.message"
          ref="textRef"
          class="modal-notification-description-text"
          :class="{
            'modal-notification-description-text--expanded': isExpanded
          }"
        ></p>
        <span
          v-if="isOverflowing"
          class="modal-notification-expand-btn"
          @click.stop="isExpanded = !isExpanded"
        >
          {{ isExpanded ? 'Свернуть' : 'Развернуть' }}
        </span>
      </div>
    </div>

    <div v-if="!notification.isRead">
      <button
        class="modal-notification-action-button"
        @click.stop="$emit('read')"
      >
        Отметить прочитанным
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { INotification } from '@/api/notification-api';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';

import { ref, computed } from 'vue';

const EVENT_ICON_MAP: Record<string, string> = {
  create: 'add-plus',
  change: 'refresh',
  ban: 'exit-circle',
  info: 'info'
};

const EVENT_LABELS: Record<string, string> = {
  create: 'Создание',
  change: 'Обновление',
  ban: 'Удаление',
  info: 'Информация'
};
const props = defineProps<{
  notification: INotification;
}>();

const emit = defineEmits(['click', 'action', 'read', 'entity-click']);

const isExpanded = ref(false);
const isOverflowing = computed(() => {
  if (!props.notification.message) return false;
  // Считаем длину текста без учета HTML-тегов (например, <mark>), чтобы быть точнее
  const plainText = props.notification.message.replace(/<[^>]*>/g, '');
  return plainText.length > 100;
});

const checkOverflow = () => {
  if (textRef.value) {
    const originalClamp = textRef.value.style.webkitLineClamp;
    textRef.value.style.webkitLineClamp = 'unset';
    textRef.value.style.webkitLineClamp = originalClamp;

    isOverflowing.value =
      textRef.value.scrollHeight > textRef.value.offsetHeight;
  }
};

onMounted(() => {
  setTimeout(checkOverflow, 100);
});

watch(
  () => props.notification.message,
  () => {
    nextTick(checkOverflow);
  }
);

const formatDate = (dateStr: string): string => {
  const formattedDate = getLocalDateAndTime(dateStr);
  return formattedDate.slice(0, 16);
};

const handleTitleClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (target.tagName === 'MARK') {
    event.stopPropagation();
    const id = target.dataset.id;
    const type = target.dataset.type;
    if (id && type) {
      emit('entity-click', { id: Number(id), type });
    }
  }
};

const formatUserName = (fullName?: string): string | null => {
  if (!fullName) return null;

  const parts = fullName.trim().split(/\s+/);

  if (parts.length === 0) return null;
  const surname = parts[0];
  const initials = parts
    .slice(1)
    .map(word => word.charAt(0).toUpperCase() + '.')
    .join('');

  return initials ? `${surname} ${initials}` : surname;
};
</script>

<style scoped>
.modal-notification {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  padding: 15px;
  gap: 10px;
  width: 527px;
  background: var(--white);
  font-size: 14px;
  border-radius: 10px;
  flex: none;
  order: 1;
  flex-grow: 0;
  cursor: pointer;
  border: 1px solid var(--border-color);
}

.modal-notification--unread {
  background: var(--primary-hover-light-color);
  border: 1px solid var(--primary-color);
  border-width: 2px;
}

.modal-notification-info {
  display: flex;
  width: 100%;
  align-items: center;
}

.modal-notification-info__left {
  display: flex;
  flex-grow: 1;
  column-gap: 10px;
}

.modal-notification-avatar {
  border-radius: 50%;
  overflow: hidden;
}

.modal-notification-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-notification-author {
  display: flex;
  align-items: center;
}

.modal-notification-author-name {
  font-weight: 600;
}
.modal-notification-date-text {
  color: #757d8a;
}

.modal-notification-content {
  flex-grow: 1;
  width: 100%;
}

.modal-notification-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.modal-notification-icon {
  width: 20px;
  height: 20px;
}

.modal-notification-title-text {
  font-weight: 700;
}

.modal-notification-title-text--create,
.modal-notification-icon--create {
  color: var(--success-color);
}
.modal-notification-title-text--change,
.modal-notification-icon--change {
  color: var(--warning-color);
}
.modal-notification-title-text--ban,
.modal-notification-icon--ban {
  color: var(--error-dark-color);
}
.modal-notification-title-text--info,
.modal-notification-icon--info {
  color: var(--primary-color);
}

.modal-notification-button-container {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  gap: 10px;
  width: 91px;
  height: 30px;

  flex: none;
  order: 1;
  flex-grow: 0;
}

.modal-notification-action-button {
  all: unset;
  height: 17px;
  font-weight: 400;
  font-size: 14px;
  line-height: 17px;
  color: var(--color-text);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 7px 8px;
  border: 1px solid var(--border-primary-color);
  border-radius: 5px;
}

.modal-notification-description-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  margin: 0;
  line-height: 1.4;
}

.modal-notification-description-text--expanded {
  -webkit-line-clamp: unset;
  display: block;
}

.modal-notification-expand-btn {
  color: var(--primary-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 4px;
  display: inline-block;
  user-select: none;
}

.modal-notification-expand-btn:hover {
  text-decoration: underline;
}
</style>
