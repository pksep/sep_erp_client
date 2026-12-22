<template>
  <div
    ref="notificationRef"
    :class="{
      'modal-notification': true,
      'modal-notification--unread': !notification.isRead,
      'modal-notification--expanded': isExpanded,
      'modal-notification--collapsed-diff-preview':
        isCollapsedDiffPreviewVisible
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
              :src="notificationAvatar"
            />
          </div>
          <div class="modal-notification-author">
            <span
              class="modal-notification-author-name"
              :data-testid="`NotificationMessage-${notification.uuid}-AuthorName`"
              >{{ notificationAuthorName }}</span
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
        @click="handleContentClick"
      >
        <div
          ref="titleRef"
          class="modal-notification-title"
          :data-testid="`NotificationMessage-${notification.uuid}-Title`"
        >
          <slot name="title-icon"
            ><YTooltip
              class="modal-notification-tooltip"
              position="top-left"
              :data-testid="`NotificationMessage-${notification.uuid}-Title-Tooltip`"
              :hint="EVENT_LABELS[notification.event] || ''"
            >
              <YIcon
                class="modal-notification-icon"
                :class="
                  notification.entityType === 'task'
                    ? 'modal-notification-icon--info'
                    : `modal-notification-icon--${notification.event}`
                "
                :data-testid="`NotificationMessage-${notification.uuid}-Title-Icon`"
                :name="getIconUrl(notification.event)"
              /> </YTooltip
          ></slot>
          <slot name="title"
            ><span
              v-html="notification.title"
              class="modal-notification-title-text"
              :class="
                notification.entityType === 'task'
                  ? 'modal-notification-title-text--info'
                  : `modal-notification-title-text--${notification.event}`
              "
              :data-testid="`NotificationMessage-${notification.uuid}-Title-Text`"
              @click="handleTitleClick"
            ></span
          ></slot>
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
            <slot name="description"
              ><template v-if="hasNotificationChanges">
                <div
                  v-if="isCollapsedDiffPreviewVisible"
                  ref="collapsedDiffPreviewRef"
                  class="modal-notification-diff-preview"
                >
                  <div class="modal-notification-diff-preview__line">
                    {{ collapsedPreviewText }}
                  </div>
                </div>

                <NotificationDiff
                  v-else
                  :changes="orderedNotificationChanges"
                  @entity-click="handleEntityClick"
                />
              </template>

              <template v-else>
                {{ notification.message }}
              </template></slot
            >
          </div>
        </div>
      </div>
      <div class="modal-notification-chevron-overlay">
        <slot
          name="expand"
          :expanded="isExpanded"
          :overflowing="isOverflowing"
          :toggle="toggleExpand"
          ><YIcon
            v-if="isOverflowing"
            class="modal-notification-chevron-btn"
            data-tour-id="NotificationMessage-Expand"
            :class="{
              'modal-notification-chevron-btn--expanded': isExpanded
            }"
            :name="'right-small'"
            @click.stop="toggleExpand"
        /></slot>
      </div>
    </div>

    <div
      v-if="!notification.isRead"
      ref="actionButtonWrapperRef"
      class="modal-notification-action-button-wrapper"
    >
      <slot name="read-action"
        ><button
          class="modal-notification-action-button"
          data-tour-id="NotificationMessage-MarkRead"
          :data-testid="`NotificationMessage-${notification.uuid}-ReadButton`"
          @click.stop="$emit('read')"
        >
          Отметить прочитанным
        </button></slot
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type {
  INotification,
  INotificationChangeBlock
} from '@/types/notification';
import { getNotificationLinkPayloadFromTarget } from '@/utils/helpers/notification-link';
import { sortNotificationChanges } from '@/utils/helpers/notification-changes';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import NotificationDiff from '@/components/Notification/NotificationDiff.vue';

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
const COLLAPSED_DESCRIPTION_LINES_COUNT = 1;
const COLLAPSED_DESCRIPTION_HEIGHT_SAFE_OFFSET = 2;
const COLLAPSED_DESCRIPTION_WIDTH_TOLERANCE = 1;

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
const collapsedDiffPreviewRef = ref<HTMLElement | null>(null);

/**
 * Сортирует блоки изменений для единообразного порядка в preview и полном diff.
 */
const orderedNotificationChanges = computed<INotificationChangeBlock[]>(() => {
  return sortNotificationChanges(props.notification.changes);
});

/**
 * Возвращает признак наличия структурированных изменений в уведомлении.
 */
const hasNotificationChanges = computed<boolean>(() => {
  return orderedNotificationChanges.value.length > 0;
});

const previewChangeBlock = computed<INotificationChangeBlock | null>(() => {
  return orderedNotificationChanges.value[0] ?? null;
});

/**
 * Собирает текст collapsed preview из первого блока изменений.
 */
const collapsedPreviewText = computed<string>(() => {
  const blockLabel = previewChangeBlock.value?.label?.trim();
  const itemLabel = previewChangeBlock.value?.items?.[0]?.label?.trim();

  if (!blockLabel) {
    return '';
  }

  if (itemLabel && itemLabel !== blockLabel) {
    return `${blockLabel}: ${itemLabel}`;
  }

  return `${blockLabel}:`;
});

/**
 * Возвращает признак отображения collapsed preview для diff-уведомления.
 */
const isCollapsedDiffPreviewVisible = computed<boolean>(() => {
  return !isExpanded.value && hasNotificationChanges.value;
});

const notificationAvatar = computed(() =>
  props.notification.isSystem ? 'system' : props.notification.userInfo?.avatar
);

const notificationAuthorName = computed(() =>
  props.notification.isSystem
    ? 'Системное'
    : formatUserName(props.notification.userInfo?.name)
);

const getPxNumber = (value: string) => Number.parseFloat(value) || 0;

const getCollapsedNotificationMaxHeight = () =>
  props.notification.isRead
    ? READ_COLLAPSED_NOTIFICATION_MAX_HEIGHT
    : UNREAD_COLLAPSED_NOTIFICATION_MAX_HEIGHT;

const getTextLineHeight = (element: HTMLElement): number => {
  const styles = getComputedStyle(element);
  return getPxNumber(styles.lineHeight) || getPxNumber(styles.fontSize);
};

/**
 * Добавляет небольшой запас по высоте, чтобы overflow не срезал нижние выносные элементы букв.
 *
 * @param height Рассчитанная высота текстового блока.
 * @param availableHeight Максимально доступная высота внутри карточки.
 * @returns Безопасная высота для collapsed-состояния.
 */
const getSafeCollapsedHeight = (
  height: number,
  availableHeight: number
): number => {
  return Math.min(
    availableHeight,
    Math.ceil(height) + COLLAPSED_DESCRIPTION_HEIGHT_SAFE_OFFSET
  );
};

const getRenderedLineRects = (
  element: HTMLElement
): Array<{ top: number; bottom: number }> => {
  const text = element.textContent?.trim();

  if (!text) {
    return [];
  }

  const range = document.createRange();
  range.selectNodeContents(element);

  const rects = Array.from(range.getClientRects())
    .filter(rect => rect.height > 0 && rect.width > 0)
    .sort((a, b) => {
      if (a.top !== b.top) {
        return a.top - b.top;
      }

      return a.left - b.left;
    });

  const lines: Array<{ top: number; bottom: number }> = [];
  const LINE_TOP_TOLERANCE = 1;

  rects.forEach(rect => {
    const lastLine = lines[lines.length - 1];

    if (!lastLine || Math.abs(lastLine.top - rect.top) > LINE_TOP_TOLERANCE) {
      lines.push({
        top: rect.top,
        bottom: rect.bottom
      });
      return;
    }

    lastLine.bottom = Math.max(lastLine.bottom, rect.bottom);
  });

  return lines;
};

/**
 * Возвращает высоту одной collapsed-строки текста.
 *
 * @param element DOM-элемент текстового сообщения.
 * @param availableHeight Максимально доступная высота внутри карточки.
 * @returns Безопасная высота однострочного collapsed-текста.
 */
const getCollapsedTextHeight = (
  element: HTMLElement,
  availableHeight: number
): number => {
  return getSafeCollapsedHeight(getTextLineHeight(element), availableHeight);
};

const hasInlineOverflow = (
  element: HTMLElement,
  availableWidth: number
): boolean => {
  return (
    Math.ceil(element.getBoundingClientRect().width) >
    Math.ceil(availableWidth) + COLLAPSED_DESCRIPTION_WIDTH_TOLERANCE
  );
};

const hasRenderedOverflow = (element: HTMLElement): boolean => {
  return (
    Math.ceil(element.scrollWidth) >
      Math.ceil(element.clientWidth) + COLLAPSED_DESCRIPTION_WIDTH_TOLERANCE ||
    Math.ceil(element.scrollHeight) > Math.ceil(element.clientHeight)
  );
};

const getTextWidthByCanvas = (element: HTMLElement): number => {
  const text = element.textContent?.trim();

  if (!text) {
    return 0;
  }

  const styles = getComputedStyle(element);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');

  if (!context) {
    return 0;
  }

  context.font = styles.font;

  return context.measureText(text).width;
};

const hasMeasuredTextOverflow = (
  element: HTMLElement,
  availableWidth: number
): boolean => {
  return (
    Math.ceil(getTextWidthByCanvas(element)) >
    Math.ceil(availableWidth) + COLLAPSED_DESCRIPTION_WIDTH_TOLERANCE
  );
};

const checkOverflowAfterFontsLoaded = (): void => {
  if (!document.fonts) {
    return;
  }

  void document.fonts.ready.then(checkOverflow);
};

/**
 * Проверяет переполнение обычного текстового сообщения
 * именно в collapsed-состоянии одной строки.
 */
const hasCollapsedDescriptionOverflow = (element: HTMLElement): boolean => {
  const elementWidth = Math.ceil(element.getBoundingClientRect().width);

  if (!elementWidth) {
    return false;
  }

  if (
    hasRenderedOverflow(element) ||
    hasMeasuredTextOverflow(element, elementWidth)
  ) {
    return true;
  }

  const collapsedDescriptionClone = element.cloneNode(true) as HTMLElement;

  collapsedDescriptionClone.classList.remove(
    'modal-notification-description-text--expanded'
  );
  collapsedDescriptionClone.style.position = 'absolute';
  collapsedDescriptionClone.style.top = '0';
  collapsedDescriptionClone.style.left = '-9999px';
  collapsedDescriptionClone.style.visibility = 'hidden';
  collapsedDescriptionClone.style.pointerEvents = 'none';
  collapsedDescriptionClone.style.display = 'inline-block';
  collapsedDescriptionClone.style.width = 'auto';
  collapsedDescriptionClone.style.maxWidth = 'none';
  collapsedDescriptionClone.style.maxHeight = 'none';
  collapsedDescriptionClone.style.overflow = 'visible';
  collapsedDescriptionClone.style.whiteSpace = 'nowrap';
  collapsedDescriptionClone.style.textOverflow = 'clip';

  document.body.appendChild(collapsedDescriptionClone);

  const hasCollapsedInlineOverflow = hasInlineOverflow(
    collapsedDescriptionClone,
    elementWidth
  );

  collapsedDescriptionClone.style.display = 'block';
  collapsedDescriptionClone.style.width = `${elementWidth}px`;
  collapsedDescriptionClone.style.maxWidth = `${elementWidth}px`;
  collapsedDescriptionClone.style.whiteSpace = 'normal';

  const renderedLineRects = getRenderedLineRects(collapsedDescriptionClone);

  const hasOverflow =
    hasCollapsedInlineOverflow ||
    renderedLineRects.length > COLLAPSED_DESCRIPTION_LINES_COUNT;

  collapsedDescriptionClone.remove();

  return hasOverflow;
};

/**
 * Возвращает фактическую высоту collapsed preview.
 *
 * @param element DOM-элемент preview.
 * @returns Высота preview с учетом реального рендера.
 */
const getCollapsedPreviewHeight = (element: HTMLElement): number => {
  return Math.max(element.getBoundingClientRect().height, element.scrollHeight);
};

/**
 * Синхронизирует флаг overflow и сбрасывает expanded,
 * когда скрытого контента в карточке больше нет.
 *
 * @param hasOverflow Есть ли скрытый контент в collapsed-состоянии.
 */
const syncOverflowState = (hasOverflow: boolean): void => {
  isOverflowing.value = hasOverflow;

  if (!hasOverflow) {
    isExpanded.value = false;
  }
};

/**
 * Пересчитывает состояние collapsed/expanded для карточки уведомления.
 */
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

    if (hasNotificationChanges.value && collapsedDiffPreviewRef.value) {
      collapsedDescriptionHeight.value = getSafeCollapsedHeight(
        getCollapsedPreviewHeight(collapsedDiffPreviewRef.value),
        availableDescriptionHeight
      );
      syncOverflowState(true);

      return;
    }

    collapsedDescriptionHeight.value = getCollapsedTextHeight(
      descriptionEl,
      availableDescriptionHeight
    );
    syncOverflowState(hasCollapsedDescriptionOverflow(descriptionEl));
  });
};

const toggleExpand = (): void => {
  isExpanded.value = !isExpanded.value;
};

/**
 * Переключает collapsed/expanded по клику на текстовую область уведомления.
 */
const handleContentClick = (event: MouseEvent): void => {
  // Ссылки внутри текста должны продолжать открывать сущности
  const payload = getNotificationLinkPayloadFromTarget(event.target);

  if (payload || !isOverflowing.value) {
    return;
  }

  toggleExpand();
};

/** Показывает иконку доски для задач, сохраняя иконки событий остальных сущностей. */
const getIconUrl = (event: string): string => {
  // Используем ту же иконку, что и карточки событий TaskActivityNotification.
  if (props.notification.entityType === 'task') return 'project';

  return EVENT_ICON_MAP[event] || '';
};

const formatDate = (dateStr: string): string => {
  const formattedDate = getLocalDateAndTime(dateStr);
  return formattedDate.slice(0, 16);
};

/**
 * Пробрасывает клик по ссылке сущности или документа наверх.
 *
 * @param event DOM-событие клика или готовый payload из дочернего компонента.
 */
const handleEntityClick = (
  event: MouseEvent | { id: number; type: string }
): void => {
  // NotificationDiff уже отдает готовый payload, поэтому эмитим его сразу.
  if ('id' in event && 'type' in event) {
    emit('entity-click', event);
    return;
  }

  // Для title и preview достаем данные ссылки прямо из mark-элемента.
  const payload = getNotificationLinkPayloadFromTarget(event.target);

  if (!payload) {
    return;
  }

  event.stopPropagation();
  emit('entity-click', payload);
};

/**
 * Обрабатывает клик по ссылке в заголовке уведомления.
 *
 * @param event Событие клика по заголовку.
 */
const handleTitleClick = (event: MouseEvent): void => {
  handleEntityClick(event);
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

onMounted(() => {
  checkOverflow();
  window.requestAnimationFrame(checkOverflow);
  checkOverflowAfterFontsLoaded();
});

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

// Вложенная история сообщает о завершении загрузки подписей и пересчитывает раскрытие.
defineExpose({ refreshLayout: checkOverflow });
</script>

<style scoped>
.modal-notification {
  min-height: 117px;
  max-height: 147px;
  height: auto;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 15px;
  width: 527px;
  background: var(--surface-overlay);
  border-radius: 10px;
  flex: none;
  order: 1;
  flex-grow: 0;
  cursor: pointer;
  border: 0.5px solid var(--border-table);
  overflow: hidden;
  overflow-wrap: anywhere;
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
  background: var(--surface-input-secondary);
  border: 1px solid var(--text-brand);
  min-height: 147px;
  max-height: 190px;
}

.modal-notification--expanded {
  height: auto;
  min-height: 117px;
  max-height: none;
  overflow: visible;
}

.modal-notification--expanded.modal-notification--unread {
  min-height: 147px;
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
  column-gap: 5px;
  min-width: 0;
}

.modal-notification-info__right {
  flex-shrink: 0;
  padding-left: 5px;
}

.modal-notification-avatar {
  border-radius: 50%;
  height: 30px;
  width: 30px;
}

.modal-notification-avatar-img {
  height: 30px !important;
  width: 30px !important;
  min-height: 30px !important;
  min-width: 30px !important;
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
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification-date-text {
  color: var(--text-secondary);
  font-size: 14px;
}

.modal-notification-content {
  min-height: 0;
  flex-grow: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  gap: 5px;
  cursor: pointer;
}

.modal-notification--expanded .modal-notification-content,
.modal-notification--expanded .modal-notification-description {
  overflow: visible;
}

.modal-notification--collapsed-diff-preview {
  max-height: 147px;
}

.modal-notification--collapsed-diff-preview.modal-notification--unread {
  max-height: 190px;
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
  padding-right: 9px;
  height: 20px;
}

.modal-notification-icon {
  width: 20px !important;
  height: 20px !important;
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
  background: var(--table-surface);
  color: var(--text-brand);
  padding: 0 4px;
  border-radius: 4px;
  cursor: pointer;
}

.modal-notification-title-text :deep(mark:hover) {
  background: var(--table-surface-hover);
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
  color: var(--status-errorDark) !important;
  background-color: var(----background-primary-color);
}
.modal-notification-title-text--info,
.modal-notification-title-text--ban:deep(mark.info),
.modal-notification-icon--info {
  color: var(--text-brand) !important;
  background-color: var(----background-primary-color);
}

.modal-notification-description {
  position: relative;
  min-height: 0;
  overflow: hidden;
  z-index: 3;
  padding-left: 35px;
  padding-right: 27px;
}

.modal-notification-description-text {
  max-height: var(--notification-description-collapsed-height, 18px);
  overflow: hidden;
  margin: 0;
  font-size: 14px;
  line-height: 120%;
  color: var(--color-text-secondary);
  white-space: nowrap;
  text-overflow: ellipsis;
}

.modal-notification-description-text--expanded {
  display: block;
  max-height: none;
  opacity: 1;
  overflow: visible;
  white-space: normal;
}

.modal-notification-diff-preview {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.modal-notification-diff-preview__line {
  display: block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-notification-diff-preview__line--row {
  display: flex;
  align-items: center;
  gap: 5px;
  overflow: visible;
  padding-bottom: 2px;
  box-sizing: border-box;
}

.modal-notification-diff-preview__line--row > * {
  min-width: 0;
}

.modal-notification-diff-preview__row-label {
  flex-shrink: 0;
}

.modal-notification-diff-preview__value--before,
.modal-notification-diff-preview__value--after {
  display: inline-block;
  max-width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 120%;
  vertical-align: top;
  padding: 2px 5px 4px;
  border-radius: 5px;
  color: var(--text-primary);
}

.modal-notification-diff-preview__value--before {
  background: #f5f5f5;
}

.modal-notification-diff-preview__value--after {
  background: #d8f2da;
}

.modal-notification-diff-preview__arrow {
  flex-shrink: 0;
  transform: rotate(180deg) scaleX(1.5);
}

.modal-notification-expand-btn {
  color: var(--text-brand);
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
  color: var(--table-surface-hover);
}

.modal-notification-action-button-wrapper {
  display: flex;
  align-self: flex-end;
}

.modal-notification-action-button {
  all: unset;
  font-weight: 500;
  font-size: 14px;
  color: var(--text-brand);
  padding: 6px 12px;
  border: 1px solid var(--text-brand);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.modal-notification-action-button:hover {
  background: var(--text-brand);
  color: var(--surface-overlay);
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
  color: var(--text-primary);
  background: var(--action-disabled-bg);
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
