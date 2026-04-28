<template>
  <div
    :class="{
      'modal-notification': true,
      'modal-notification--unread': !notification.isRead
    }"
    :data-testid="`NotificationMessage-${notification.uuid}`"
  >
    <div
      class="modal-notification-info"
      :data-testid="`NotificationMessage-${notification.uuid}-Info`"
    >
      <div
        class="modal-notification-info__left"
        :data-testid="`NotificationMessage-${notification.uuid}-Info-Left`"
      >
        <div class="modal-notification-avatar">
          <Avatar
            alt="avatar"
            class="modal-notification-avatar-img"
            :data-testid="`NotificationMessage-${notification.uuid}-Avatar`"
            :src="
              notification.isSystem ? 'system' : notification.userInfo?.avatar
            "
          />
        </div>
        <div class="modal-notification-author">
          <span
            class="modal-notification-author-name"
            :data-testid="`NotificationMessage-${notification.uuid}-AuthorName`"
            >{{
              notification.isSystem
                ? `Системное`
                : formatUserName(notification.userInfo?.name)
            }}</span
          >
        </div>
      </div>
      <div
        class="modal-notification-info__right"
        :data-testid="`NotificationMessage-${notification.uuid}-Info-Right`"
      >
        <div class="modal-notification-date">
          <span
            class="modal-notification-date-text"
            :data-testid="`NotificationMessage-${notification.uuid}-Date`"
            >{{ formatDate(notification.createdAt) }}</span
          >
        </div>
      </div>
    </div>

    <div
      class="modal-notification-content"
      :data-testid="`NotificationMessage-${notification.uuid}-Content`"
    >
      <div
        class="modal-notification-title"
        :data-testid="`NotificationMessage-${notification.uuid}-Title`"
      >
        <YTooltip
          class="modal-notification-tooltip"
          position="top-left"
          :data-testid="`NotificationMessage-${notification.uuid}-Title-Tooltip`"
          :hint="EVENT_LABELS[notification.event] || ''"
        >
          <YIcon
            class="modal-notification-icon"
            :class="`modal-notification-icon--${notification.event}`"
            :data-testid="`NotificationMessage-${notification.uuid}-Title-Icon`"
            :name="getIconUrl(notification.event)"
          />
        </YTooltip>
        <span
          v-html="notification.title"
          class="modal-notification-title-text"
          :class="`modal-notification-title-text--${notification.event}`"
          :data-testid="`NotificationMessage-${notification.uuid}-Title-Text`"
          @click="handleTitleClick"
        ></span>
      </div>
      <div class="modal-notification-description">
        <div
          ref="descriptionRef"
          class="modal-notification-description-text"
          :class="{
            'modal-notification-description-text--expanded': isExpanded
          }"
        >
          <template v-if="notification.changes?.length">
            <NotificationDiff :changes="notification.changes" />
          </template>

          <template v-else>
            {{ notification.message }}
          </template>
        </div>

        <YIcon
          v-if="isOverflowing"
          class="modal-notification-chevron-btn chevron-overlay"
          :class="{
            'modal-notification-chevron-btn--expanded': isExpanded
          }"
          :name="'right-small'"
          @click.stop="toggleExpand"
        />
      </div>
    </div>

    <div v-if="!notification.isRead">
      <button
        class="modal-notification-action-button"
        :data-testid="`NotificationMessage-${notification.uuid}-ReadButton`"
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
import { nextTick, onMounted, ref, watch } from 'vue';
import NotificationDiff from './NotificationDiff.vue';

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

const DESCRIPTION_COLLAPSED_HEIGHT = 52;
const isExpanded = ref(false);
const isOverflowing = ref(false);
const descriptionRef = ref<HTMLElement | null>(null);

const checkOverflow = async () => {
  await nextTick();

  const el = descriptionRef.value;
  if (!el) return;

  const fullHeight = el.scrollHeight;
  isOverflowing.value = fullHeight > DESCRIPTION_COLLAPSED_HEIGHT + 1;

  if (!isOverflowing.value) {
    isExpanded.value = false;
  }
};

const toggleExpand = () => {
  isExpanded.value = !isExpanded.value;
};

const getIconUrl = (event: string) => {
  return EVENT_ICON_MAP[event] || '';
};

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

onMounted(checkOverflow);

watch(
  () => [props.notification.message, props.notification.changes],
  checkOverflow,
  { deep: true }
);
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
  border-radius: 10px;
  flex: none;
  order: 1;
  flex-grow: 0;
  cursor: pointer;
  border: 1px solid var(--border-color);
  margin-bottom: 15px;
  overflow-wrap: anywhere;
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
  color: var(--color-text);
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
  margin-bottom: 6px;
}

.modal-notification-tooltip {
  padding-left: 7px;
  padding-right: 14px;
}

.modal-notification-icon {
  width: 18px;
  height: 18px;
  opacity: 0.8;
}

.modal-notification-title-text {
  font-weight: 700;
  line-height: 1.4;
}

.modal-notification-title-text :deep(mark) {
  background: var(--primary-hover-light-color);
  color: var(--primary-color);
  padding: 0 4px;
  border-radius: 4px;
  cursor: pointer;
  transition: background 0.2s;
}

.modal-notification-title-text :deep(mark:hover) {
  background: var(--primary-hover-color);
}

.modal-notification-title-text--create,
.modal-notification-title-text--create:deep(mark.link),
.modal-notification-icon--create {
  color: var(--success-color) !important;
  background-color: var(----background-primary-color);
}
.modal-notification-title-text--change,
.modal-notification-title-text--change:deep(mark.link),
.modal-notification-icon--change {
  color: var(--warning-color) !important;
  background-color: var(----background-primary-color);
}
.modal-notification-title-text--ban,
.modal-notification-title-text--ban:deep(mark.link),
.modal-notification-icon--ban {
  color: var(--error-dark-color) !important;
  background-color: var(----background-primary-color);
}
.modal-notification-title-text--info,
.modal-notification-title-text--ban:deep(mark.info),
.modal-notification-icon--info {
  color: var(--primary-color) !important;
  background-color: var(----background-primary-color);
}

.modal-notification-description {
  position: relative;
  margin-bottom: 4px;
  padding-left: 45px;
}

.modal-notification-description-text {
  max-height: 52px;
  overflow: hidden;
  margin: 0;
  line-height: 1.5;
  color: var(--color-text-secondary);
  transition:
    max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1),
    opacity 0.3s ease;
}

.modal-notification-description-text--expanded {
  display: block;
  max-height: none;
  opacity: 1;
}

.modal-notification-expand-btn {
  color: var(--primary-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  user-select: none;
  transition: color 0.2s;
}

.modal-notification-expand-btn:hover {
  color: var(--primary-hover-color);
}

.modal-notification-action-button {
  all: unset;
  font-weight: 500;
  font-size: 14px;
  color: var(--primary-color);
  padding: 6px 12px;
  border: 1px solid var(--primary-color);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 5px;
}

.modal-notification-action-button:hover {
  background: var(--primary-color);
  color: var(--white);
}

.modal-notification-description {
  position: relative;
}
.chevron-overlay {
  position: absolute;
  right: 0;
  bottom: 0;
  cursor: pointer;
}

.modal-notification-chevron-btn {
  border-radius: 6px;
  color: var(--color-text);
}
.modal-notification-chevron-btn:hover {
  background-color: var(--accordion-button-hover-background-color);
}
.modal-notification-chevron-btn:active {
  color: var(--accordion-button-active-color);
  background-color: var(--accordion-button-active-background-color);
}
.modal-notification-chevron-btn {
  transition: all 0.2s ease;
}
.modal-notification-chevron-btn--expanded {
  transform: rotate(90deg);
}
</style>
