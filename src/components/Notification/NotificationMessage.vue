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
            <template v-if="orderedNotificationChanges.length">
              <div
                v-if="isCollapsedDiffPreviewVisible"
                ref="collapsedDiffPreviewRef"
                class="modal-notification-diff-preview"
              >
                <div class="modal-notification-diff-preview__line">
                  {{ previewChangeBlock.label }}:
                </div>

                <div
                  v-if="!collapsedPreviewContainsTable"
                  class="modal-notification-diff-preview__line modal-notification-diff-preview__line--row"
                >
                  <span
                    v-if="
                      previewChangeItem.label &&
                      previewChangeItem.label !== previewChangeBlock.label
                    "
                    class="modal-notification-diff-preview__row-label"
                  >
                    {{ previewChangeItem.label }}:
                  </span>

                  <template v-if="previewChangeItem.type === 'update'">
                    <NotificationValue
                      v-if="
                        previewChangeItem.before &&
                        !collapsedPreviewContainsStructuredBefore
                      "
                      value-class="modal-notification-diff-preview__value--before"
                      :value="previewChangeItem.before"
                      @entity-click="handleEntityClick"
                    />
                    <span
                      v-if="
                        previewChangeItem.before &&
                        previewChangeItem.after &&
                        !collapsedPreviewContainsTable
                      "
                      class="modal-notification-diff-preview__arrow"
                    >
                      <YIcon height="14" name="arrow-left" />
                    </span>
                    <NotificationValue
                      v-if="
                        previewChangeItem.after &&
                        !collapsedPreviewContainsStructuredAfter
                      "
                      value-class="modal-notification-diff-preview__value--after"
                      :value="previewChangeItem.after"
                      @entity-click="handleEntityClick"
                    />
                  </template>

                  <template v-else-if="previewChangeItem.type === 'add'">
                    <NotificationValue
                      v-if="!collapsedPreviewContainsStructuredAfter"
                      value-class="modal-notification-diff-preview__value--after"
                      :value="previewChangeItem.after"
                      @entity-click="handleEntityClick"
                    />
                  </template>

                  <template v-else-if="previewChangeItem.type === 'remove'">
                    <NotificationValue
                      v-if="!collapsedPreviewContainsStructuredBefore"
                      value-class="modal-notification-diff-preview__value--before"
                      :value="previewChangeItem.before"
                      @entity-click="handleEntityClick"
                    />
                  </template>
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
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type {
  INotification,
  INotificationChangeBlock,
  INotificationDiffValue
} from '@/types/notification';
import { getNotificationLinkPayloadFromTarget } from '@/utils/helpers/notification-link';
import { sortNotificationChanges } from '@/utils/helpers/notification-changes';
import Avatar from '@/UI/Avatar/Avatar.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import NotificationDiff from '@/components/Notification/NotificationDiff.vue';
import NotificationValue from '@/components/Notification/NotificationValue.vue';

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
const COLLAPSED_DESCRIPTION_LINES_COUNT = 2;
const COLLAPSED_DESCRIPTION_HEIGHT_SAFE_OFFSET = 2;
const COLLAPSED_DESCRIPTION_OVERFLOW_TOLERANCE = 2;
const COLLAPSED_DIFF_PREVIEW_EXTRA_HEIGHT = 5;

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

const previewChangeBlock = computed<INotificationChangeBlock | null>(() => {
  return orderedNotificationChanges.value[0] ?? null;
});

const previewChangeItem = computed<INotificationDiffValue | null>(() => {
  return previewChangeBlock.value?.items?.[0] ?? null;
});

/**
 * Возвращает признак отображения collapsed preview для diff-уведомления.
 */
const isCollapsedDiffPreviewVisible = computed<boolean>(() => {
  return (
    !isExpanded.value &&
    !!orderedNotificationChanges.value.length &&
    !!previewChangeBlock.value &&
    !!previewChangeItem.value
  );
});

/**
 * Проверяет, что значение diff-поля будет отображаться таблицей.
 *
 * @param value Значение поля уведомления.
 * @returns `true`, если значение соответствует structured-таблице.
 */
const isStructuredTableValue = (value: unknown): boolean => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  if (Array.isArray(value)) {
    return value.some(item => isStructuredTableValue(item));
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'number' &&
    typeof candidate.name === 'string' &&
    typeof candidate.designation === 'string' &&
    (typeof candidate.quantity === 'number' ||
      typeof candidate.quantity === 'string') &&
    typeof candidate.measure === 'string'
  );
};

const collapsedPreviewContainsStructuredBefore = computed<boolean>(() => {
  return isStructuredTableValue(previewChangeItem.value?.before);
});

const collapsedPreviewContainsStructuredAfter = computed<boolean>(() => {
  return isStructuredTableValue(previewChangeItem.value?.after);
});

const collapsedPreviewContainsTable = computed<boolean>(() => {
  return (
    collapsedPreviewContainsStructuredBefore.value ||
    collapsedPreviewContainsStructuredAfter.value
  );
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
  (props.notification.isRead
    ? READ_COLLAPSED_NOTIFICATION_MAX_HEIGHT
    : UNREAD_COLLAPSED_NOTIFICATION_MAX_HEIGHT) +
  (isCollapsedDiffPreviewVisible.value
    ? COLLAPSED_DIFF_PREVIEW_EXTRA_HEIGHT
    : 0);

const getTextLineHeight = (element: HTMLElement): number => {
  const styles = getComputedStyle(element);
  return getPxNumber(styles.lineHeight) || getPxNumber(styles.fontSize);
};

const getTextTwoLinesHeight = (element: HTMLElement): number => {
  return getTextLineHeight(element) * COLLAPSED_DESCRIPTION_LINES_COUNT;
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

/**
 * Проверяет переполнение с учетом погрешности округления браузера.
 *
 * @param contentHeight Полная высота контента.
 * @param visibleHeight Доступная видимая высота.
 * @returns `true`, если контент действительно выходит за границы видимой области.
 */
const isHeightOverflowing = (
  contentHeight: number,
  visibleHeight: number
): boolean => {
  return (
    Math.ceil(contentHeight) >
    Math.ceil(visibleHeight) + COLLAPSED_DESCRIPTION_OVERFLOW_TOLERANCE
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

const getCollapsedContentHeight = (
  element: HTMLElement,
  availableHeight: number
): number => {
  const renderedLineRects = getRenderedLineRects(element);

  if (!renderedLineRects.length) {
    return 0;
  }

  const elementTop = element.getBoundingClientRect().top;
  const visibleLineRects = renderedLineRects.slice(
    0,
    COLLAPSED_DESCRIPTION_LINES_COUNT
  );

  const fittedHeight = visibleLineRects.reduce((height, rect) => {
    const lineBottom = rect.bottom - elementTop;

    if (lineBottom <= availableHeight + 1) {
      return lineBottom;
    }

    return height;
  }, 0);

  if (fittedHeight > 0) {
    return getSafeCollapsedHeight(fittedHeight, availableHeight);
  }

  return getSafeCollapsedHeight(
    getTextTwoLinesHeight(element),
    availableHeight
  );
};

const isCollapsedDiffHidden = (): boolean => {
  if (!orderedNotificationChanges.value.length) {
    return false;
  }

  const firstChangeBlock = previewChangeBlock.value;

  if (!firstChangeBlock) {
    return false;
  }

  return (
    orderedNotificationChanges.value.length > 1 ||
    firstChangeBlock.items.length > 1
  );
};

/**
 * Проверяет, что текст внутри элемента реально обрезан браузером.
 *
 * @param element DOM-элемент с `ellipsis` или ограниченной шириной.
 * @returns `true`, если содержимое не помещается в видимую область элемента.
 */
const isElementTextOverflowing = (element: HTMLElement): boolean => {
  return (
    Math.ceil(element.scrollWidth) >
      Math.ceil(element.clientWidth) +
        COLLAPSED_DESCRIPTION_OVERFLOW_TOLERANCE ||
    Math.ceil(element.scrollHeight) >
      Math.ceil(element.clientHeight) + COLLAPSED_DESCRIPTION_OVERFLOW_TOLERANCE
  );
};

/**
 * Проверяет, что collapsed preview diff содержит значения,
 * которые обрезаны `ellipsis` и требуют раскрытия карточки.
 *
 * @returns `true`, если хотя бы одно preview-значение скрыто не полностью.
 */
const hasCollapsedDiffPreviewEllipsis = (): boolean => {
  const collapsedDiffPreviewEl = collapsedDiffPreviewRef.value;

  if (!collapsedDiffPreviewEl) {
    return false;
  }

  const previewHeaderLine = collapsedDiffPreviewEl.querySelector<HTMLElement>(
    ':scope > .modal-notification-diff-preview__line:not(.modal-notification-diff-preview__line--row)'
  );

  if (previewHeaderLine && isElementTextOverflowing(previewHeaderLine)) {
    return true;
  }

  const previewValueElements = Array.from(
    collapsedDiffPreviewEl.querySelectorAll<HTMLElement>(
      '.modal-notification-diff-preview__value--before, .modal-notification-diff-preview__value--after'
    )
  );

  return previewValueElements.some(element => {
    return isElementTextOverflowing(element);
  });
};

/**
 * Возвращает количество верхнеуровневых строк в collapsed preview diff.
 *
 * @returns Число строк preview, которые реально отображаются в карточке.
 */
const getCollapsedDiffPreviewLinesCount = (): number => {
  const collapsedDiffPreviewEl = collapsedDiffPreviewRef.value;

  if (!collapsedDiffPreviewEl) {
    return 0;
  }

  return collapsedDiffPreviewEl.querySelectorAll(
    ':scope > .modal-notification-diff-preview__line'
  ).length;
};

/**
 * Возвращает высоту строки preview с учетом line-height и внутренних padding.
 *
 * @param element DOM-элемент строки preview.
 * @returns Высота строки, достаточная для корректного отображения содержимого.
 */
const getCollapsedDiffPreviewLineHeight = (element: HTMLElement): number => {
  const elementStyles = getComputedStyle(element);
  const lineHeight =
    getPxNumber(elementStyles.lineHeight) ||
    getPxNumber(elementStyles.fontSize);
  const verticalPadding =
    getPxNumber(elementStyles.paddingTop) +
    getPxNumber(elementStyles.paddingBottom);

  return Math.max(
    element.getBoundingClientRect().height,
    element.scrollHeight,
    Math.ceil(lineHeight + verticalPadding)
  );
};

/**
 * Возвращает высоту collapsed preview diff с учетом line-height, padding и gap между строками.
 *
 * @returns Реальная высота preview, необходимая для корректного отображения двух строк.
 */
const getCollapsedDiffPreviewHeight = (): number => {
  const collapsedDiffPreviewEl = collapsedDiffPreviewRef.value;

  if (!collapsedDiffPreviewEl) {
    return 0;
  }

  const collapsedDiffPreviewStyles = getComputedStyle(collapsedDiffPreviewEl);
  const collapsedDiffPreviewGap = getPxNumber(
    collapsedDiffPreviewStyles.rowGap || collapsedDiffPreviewStyles.gap
  );
  const collapsedDiffPreviewLines = Array.from(
    collapsedDiffPreviewEl.querySelectorAll<HTMLElement>(
      ':scope > .modal-notification-diff-preview__line'
    )
  );

  return collapsedDiffPreviewLines.reduce((height, line, index) => {
    const lineHeight = getCollapsedDiffPreviewLineHeight(line);
    const gapOffset =
      index < collapsedDiffPreviewLines.length - 1
        ? collapsedDiffPreviewGap
        : 0;

    return height + lineHeight + gapOffset;
  }, 0);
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

    if (
      orderedNotificationChanges.value.length &&
      collapsedDiffPreviewRef.value
    ) {
      const collapsedDiffPreviewHeight = getCollapsedDiffPreviewHeight();
      const collapsedDiffPreviewLinesCount =
        getCollapsedDiffPreviewLinesCount();
      const hasCollapsedDiffPreviewOverflow = hasCollapsedDiffPreviewEllipsis();

      collapsedDescriptionHeight.value = getSafeCollapsedHeight(
        collapsedDiffPreviewHeight,
        availableDescriptionHeight
      );

      isOverflowing.value =
        collapsedDiffPreviewLinesCount > COLLAPSED_DESCRIPTION_LINES_COUNT ||
        collapsedPreviewContainsTable.value ||
        isCollapsedDiffHidden() ||
        hasCollapsedDiffPreviewOverflow;

      if (!isOverflowing.value) {
        isExpanded.value = false;
      }

      return;
    }

    const renderedLineRects = getRenderedLineRects(descriptionEl);
    const collapsedContentHeight = getCollapsedContentHeight(
      descriptionEl,
      availableDescriptionHeight
    );

    collapsedDescriptionHeight.value = collapsedContentHeight;

    const fullHeight = descriptionEl.scrollHeight;

    isOverflowing.value =
      renderedLineRects.length > COLLAPSED_DESCRIPTION_LINES_COUNT ||
      isHeightOverflowing(fullHeight, collapsedDescriptionHeight.value);

    if (!isOverflowing.value) {
      isExpanded.value = false;
    }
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

const getIconUrl = (event: string): string => {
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
  background: var(--background-light-color);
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
  color: var(--text-color);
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
  cursor: pointer;
}

.modal-notification--expanded .modal-notification-content,
.modal-notification--expanded .modal-notification-description {
  overflow: visible;
}

.modal-notification--collapsed-diff-preview {
  max-height: calc(147px + 5px);
}

.modal-notification--collapsed-diff-preview.modal-notification--unread {
  max-height: calc(190px + 5px);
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
  line-height: 120%;
  color: var(--color-text-secondary);
}

.modal-notification-description-text--expanded {
  display: block;
  max-height: none;
  opacity: 1;
  overflow: visible;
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
  color: var(--text-color);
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
  bottom: 2px;
  z-index: 4;
  height: 22px;
  width: 22px;
}

.modal-notification-chevron-btn {
  width: 22px;
  height: 22px;
  padding: 3px;
  border-radius: 6px;
  color: var(--text-color);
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
