<template>
  <div
    ref="notificationRef"
    :class="{
      'modal-notification': true,
      'modal-notification--unread': !notification.isRead,
      'modal-notification--expanded': isExpanded
    }"
    :data-testid="`NotificationMessage-${notification.uuid}`"
  >
    <div ref="containerRef" class="modal-notification-container">
      <div
        ref="infoRef"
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
        ref="contentRef"
        class="modal-notification-content"
        :data-testid="`NotificationMessage-${notification.uuid}-Content`"
      >
        <div
          ref="titleRef"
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
            :style="{
              '--notification-description-collapsed-height': `${collapsedDescriptionHeight}px`
            }"
          >
            <template v-if="notification.changes?.length">
              <NotificationDiff :changes="notification.changes" />
            </template>

            <template v-else>
              {{ notification.message }}
            </template>
          </div>
        </div>
      </div>
      <div class="modal-notification-chevron-overlay">
        <YIcon
          v-if="isOverflowing"
          class="modal-notification-chevron-btn"
          :class="{
            'modal-notification-chevron-btn--expanded': isExpanded
          }"
          :name="'right-small'"
          @click.stop="toggleExpand"
        />
      </div>
    </div>

    <div
      v-if="!notification.isRead"
      ref="actionButtonWrapperRef"
      class="modal-notification-action-button-wrapper"
    >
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
import type { INotification } from '@/types/notification';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import NotificationDiff from '@/components/Notification/NotificationDiff.vue';
import { nextTick, onMounted, ref, watch } from 'vue';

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

const READ_COLLAPSED_NOTIFICATION_MAX_HEIGHT = 147;
const UNREAD_COLLAPSED_NOTIFICATION_MAX_HEIGHT = 190;
const COLLAPSED_DESCRIPTION_ELEMENTS_COUNT = 2;
const SINGLE_COLLAPSED_ELEMENT_MAX_HEIGHT = 32;

const isExpanded = ref(false);
const isOverflowing = ref(false);
const collapsedDescriptionHeight = ref(0);
const notificationRef = ref<HTMLElement | null>(null);
const containerRef = ref<HTMLElement | null>(null);
const infoRef = ref<HTMLElement | null>(null);
const contentRef = ref<HTMLElement | null>(null);
const titleRef = ref<HTMLElement | null>(null);
const actionButtonWrapperRef = ref<HTMLElement | null>(null);
const descriptionRef = ref<HTMLElement | null>(null);

const getPxNumber = (value: string) => Number.parseFloat(value) || 0;

const getCollapsedNotificationMaxHeight = () =>
  props.notification.isRead
    ? READ_COLLAPSED_NOTIFICATION_MAX_HEIGHT
    : UNREAD_COLLAPSED_NOTIFICATION_MAX_HEIGHT;

const getTextTwoLinesHeight = (element: HTMLElement): number => {
  const styles = getComputedStyle(element);
  const lineHeight =
    getPxNumber(styles.lineHeight) || getPxNumber(styles.fontSize);

  return lineHeight * COLLAPSED_DESCRIPTION_ELEMENTS_COUNT;
};

const getTwoNestedElementsHeight = (element: HTMLElement): number => {
  let container: HTMLElement | null = element;

  while (container && container.children.length === 1) {
    container = container.firstElementChild as HTMLElement | null;
  }

  if (!container || !container.children.length) {
    return 0;
  }

  const children = Array.from(container.children).filter(
    child => child instanceof HTMLElement
  ) as HTMLElement[];

  if (!children.length) {
    return 0;
  }

  const limitedChildren = children.slice(
    0,
    COLLAPSED_DESCRIPTION_ELEMENTS_COUNT
  );
  const containerStyles = getComputedStyle(container);
  const gap =
    getPxNumber(containerStyles.rowGap) || getPxNumber(containerStyles.gap);

  return (
    limitedChildren.reduce(
      (height, child) => height + child.getBoundingClientRect().height,
      0
    ) +
    gap * Math.max(0, limitedChildren.length - 1)
  );
};

const getNestedVisibleElements = (element: HTMLElement): HTMLElement[] => {
  let container: HTMLElement | null = element;

  while (container && container.children.length === 1) {
    container = container.firstElementChild as HTMLElement | null;
  }

  if (!container) {
    return [];
  }

  if (!container.children.length) {
    return container.getBoundingClientRect().height > 0 &&
      container.textContent?.trim()
      ? [container]
      : [];
  }

  return Array.from(container.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement && child.getBoundingClientRect().height > 0
  );
};

const getRenderedLineCount = (element: HTMLElement): number => {
  const text = element.textContent?.trim();

  if (!text) {
    return 0;
  }

  const range = document.createRange();
  range.selectNodeContents(element);

  const rects = Array.from(range.getClientRects()).filter(
    rect => rect.height > 0
  );

  range.detach?.();

  return rects.length;
};

const checkOverflow = (): void => {
  nextTick(() => {
    const descriptionEl = descriptionRef.value;
    const notificationEl = notificationRef.value;
    const containerEl = containerRef.value;
    const infoEl = infoRef.value;
    const contentEl = contentRef.value;
    const titleEl = titleRef.value;

    if (
      !descriptionEl ||
      !notificationEl ||
      !containerEl ||
      !infoEl ||
      !contentEl ||
      !titleEl
    ) {
      return;
    }

    const notificationStyles = getComputedStyle(notificationEl);
    const containerStyles = getComputedStyle(containerEl);
    const contentStyles = getComputedStyle(contentEl);

    const notificationPadding =
      getPxNumber(notificationStyles.paddingTop) +
      getPxNumber(notificationStyles.paddingBottom);
    const notificationGap =
      !props.notification.isRead && actionButtonWrapperRef.value
        ? getPxNumber(notificationStyles.gap)
        : 0;
    const containerGap = getPxNumber(containerStyles.gap);
    const contentGap = getPxNumber(contentStyles.gap);

    const infoHeight = infoEl.getBoundingClientRect().height;
    const titleHeight = titleEl.getBoundingClientRect().height;
    const actionHeight =
      actionButtonWrapperRef.value?.getBoundingClientRect().height ?? 0;

    const occupiedHeight =
      notificationPadding +
      notificationGap +
      containerGap +
      contentGap +
      infoHeight +
      titleHeight +
      actionHeight;

    const availableDescriptionHeight = Math.max(
      0,
      getCollapsedNotificationMaxHeight() - occupiedHeight
    );
    const nestedElements = getNestedVisibleElements(descriptionEl);
    const nestedElementsHeight = getTwoNestedElementsHeight(descriptionEl);
    const collapsedContentHeight =
      nestedElementsHeight || getTextTwoLinesHeight(descriptionEl);

    collapsedDescriptionHeight.value = Math.min(
      availableDescriptionHeight,
      collapsedContentHeight
    );

    const fullHeight = descriptionEl.scrollHeight;
    const singleNestedElementHeight =
      nestedElements.length === 1
        ? nestedElements[0].getBoundingClientRect().height
        : null;
    const singleNestedElementLineCount =
      nestedElements.length === 1
        ? getRenderedLineCount(nestedElements[0])
        : null;

    isOverflowing.value =
      fullHeight > collapsedDescriptionHeight.value + 1 &&
      !(
        singleNestedElementHeight !== null &&
        (singleNestedElementHeight <= SINGLE_COLLAPSED_ELEMENT_MAX_HEIGHT ||
          (singleNestedElementLineCount !== null &&
            singleNestedElementLineCount <=
              COLLAPSED_DESCRIPTION_ELEMENTS_COUNT))
      );

    if (!isOverflowing.value) {
      isExpanded.value = false;
    }
  });
};

const toggleExpand = (): void => {
  isExpanded.value = !isExpanded.value;
};

const getIconUrl = (event: string): string => {
  return EVENT_ICON_MAP[event] || '';
};

const formatDate = (dateStr: string): string => {
  const formattedDate = getLocalDateAndTime(dateStr);
  return formattedDate.slice(0, 16);
};

const handleTitleClick = (event: MouseEvent): void => {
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
  () => [
    props.notification.title,
    props.notification.message,
    props.notification.changes,
    props.notification.isRead
  ],
  checkOverflow,
  { deep: true }
);
</script>

<style scoped>
.modal-notification {
  min-height: 123px;
  max-height: 147px;
  height: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 15px;
  width: 527px;
  background: var(--white);
  border-radius: 10px;
  flex: none;
  order: 1;
  flex-grow: 0;
  cursor: pointer;
  border: 0.5px solid var(--border-color);
  overflow: hidden;
  overflow-wrap: anywhere;
  font-size: 16px;
  gap: 10px;
  isolation: isolate;
  position: relative;
}
.modal-notification-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  position: relative;
}

.modal-notification--unread {
  background: var(--primary-hover-light-color);
  border: 1px solid var(--primary-color);
  min-height: 164px;
  max-height: 190px;
}

.modal-notification--expanded {
  height: auto;
  min-height: 123px;
  max-height: none;
  overflow: visible;
}

.modal-notification--expanded.modal-notification--unread {
  min-height: 164px;
  max-height: none;
}

.modal-notification-info {
  display: flex;
  width: 100%;
  align-items: center;
  min-width: 0;
}

.modal-notification-info__left {
  display: flex;
  flex-grow: 1;
  column-gap: 10px;
  min-width: 0;
}

.modal-notification-info__right {
  flex-shrink: 0;
  padding-left: 10px;
}

.modal-notification-avatar {
  border-radius: 50%;
  height: 35px;
  width: 35px;
}

.modal-notification-avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.modal-notification-author {
  display: flex;
  align-items: center;
  min-width: 0;
}

.modal-notification-author-name {
  display: block;
  font-weight: 600;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification-date-text {
  color: #757d8a;
}

.modal-notification-content {
  min-height: 0;
  flex-grow: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 5px;
}

.modal-notification--expanded .modal-notification-content,
.modal-notification--expanded .modal-notification-description {
  overflow: visible;
}

.modal-notification-title {
  display: flex;
  align-items: center;
  min-width: 0;
  position: relative;
  z-index: 1;
}

.modal-notification-tooltip {
  flex-shrink: 0;
  padding-left: 6px;
  padding-right: 16px;
  height: 24px;
}

.modal-notification-icon {
  width: 18px;
  height: 18px;
  opacity: 0.8;
}

.modal-notification-title-text {
  display: block;
  min-width: 0;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification-title-text :deep(mark) {
  background: var(--primary-hover-light-color);
  color: var(--primary-color);
  padding: 0 4px;
  border-radius: 4px;
  cursor: pointer;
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
  min-height: 0;
  overflow: hidden;
  z-index: 3;
  padding-left: 46px;
  padding-right: 27px;
}

.modal-notification-description-text {
  max-height: var(--notification-description-collapsed-height, 52px);
  overflow: hidden;
  margin: 0;
  line-height: 100%;
  color: var(--color-text-secondary);
}

.modal-notification-description-text--expanded {
  display: block;
  max-height: none;
  opacity: 1;
  overflow: visible;
}

.modal-notification-expand-btn {
  color: var(--primary-color);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 6px;
  display: inline-flex;
  align-items: center;
  user-select: none;
  transition: color 0.2s;
}

.modal-notification-expand-btn:hover {
  color: var(--primary-hover-color);
}

.modal-notification-action-button-wrapper {
  display: flex;
  align-self: flex-end;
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
}

.modal-notification-action-button:hover {
  background: var(--primary-color);
  color: var(--white);
}

.modal-notification-chevron-overlay {
  position: absolute;
  right: 0;
  bottom: 0;
  z-index: 4;
  height: 22px;
  width: 22px;
}

.modal-notification-chevron-btn {
  width: 22px;
  height: 22px;
  padding: 3px;
  border-radius: 6px;
  color: var(--color-text);
  background: #f5f5f5;
  cursor: pointer;
  z-index: 4;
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
