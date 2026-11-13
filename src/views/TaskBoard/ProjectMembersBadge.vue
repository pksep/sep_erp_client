<template>
  <span
    ref="anchorRef"
    class="project-members-badge"
    @focusin="openPopover"
    @focusout="scheduleClose"
    @keydown.esc.stop="closePopover"
    @mouseenter="openPopover"
    @mouseleave="scheduleClose"
  >
    <button
      class="project-members-badge__trigger"
      data-tour-id="ProjectMembersBadge-Button-Uchastnikov-1"
      type="button"
      :aria-describedby="isOpen ? popoverId : undefined"
      :aria-label="`Показать участников проекта: ${props.count}`"
      :data-testid="props.dataTestid"
      @click.stop="openPopover"
    >
      {{ props.count }} участников
    </button>

    <Teleport to="body">
      <span
        v-if="isOpen && props.count > 0"
        :id="popoverId"
        ref="popoverRef"
        class="project-members-badge__popover"
        data-testid="ProjectMembersBadge-Popover"
        role="tooltip"
        @click.stop
        @mouseenter="cancelClose"
        @mouseleave="scheduleClose"
      >
        <span class="project-members-badge__list">
          <span v-if="props.loading" class="project-members-badge__empty">
            Загружаем участников…
          </span>
          <span v-else-if="props.error" class="project-members-badge__empty">
            Не удалось загрузить участников
          </span>
          <template v-else-if="projectUsers.length">
            <span
              v-for="user in projectUsers"
              :key="user.key"
              class="project-members-badge__option"
            >
              <YBadges type="blue" disabled :text="user.value" />
            </span>
          </template>
          <span v-else class="project-members-badge__empty">
            Участники не загружены
          </span>
        </span>
      </span>
    </Teleport>
  </span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { createPopper, type Instance } from '@popperjs/core';
import type { IBoardUserOption } from '@/stores/interface/task-board-projects';
import type { IProjectMembersBadgeProps } from './interface/project-members-badge';

const props = withDefaults(defineProps<IProjectMembersBadgeProps>(), {
  memberIds: () => [],
  users: () => [],
  loading: false,
  error: '',
  dataTestid: 'ProjectMembersBadge'
});

const anchorRef = ref<HTMLElement | null>(null);
const popoverRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const popoverId = `project-members-${useId()}`;
let positioner: Instance | null = null;
let closeTimer: ReturnType<typeof setTimeout> | null = null;

/** Сохраняет открытый список при переходе указателя с кнопки на участников. */
const cancelClose = (): void => {
  if (closeTimer) clearTimeout(closeTimer);

  closeTimer = null;
};

/** Открывает тот же список при наведении и при клавиатурном фокусе. */
const openPopover = (): void => {
  cancelClose();
  isOpen.value = props.count > 0;
};

/** Закрывает подсказку, в том числе по Escape и при удалении карточки. */
const closePopover = (): void => {
  cancelClose();
  isOpen.value = false;
};

/** Даёт указателю пересечь промежуток между кнопкой и отдельным слоем списка. */
const scheduleClose = (): void => {
  cancelClose();
  closeTimer = setTimeout(() => {
    closeTimer = null;
    if (!anchorRef.value?.contains(document.activeElement)) closePopover();
  }, 120);
};

// Позиционирование и подписки на прокрутку существуют только у открытого списка.
watch(
  [isOpen, anchorRef, popoverRef],
  () => {
    positioner?.destroy();
    positioner = null;

    if (!isOpen.value || !anchorRef.value || !popoverRef.value) return;

    positioner = createPopper(anchorRef.value, popoverRef.value, {
      strategy: 'fixed',
      placement: 'bottom-start',
      modifiers: [
        { name: 'offset', options: { offset: [0, 4] } },
        { name: 'flip', options: { fallbackPlacements: ['top-start'] } },
        { name: 'preventOverflow', options: { padding: 8 } }
      ]
    });
  },
  { flush: 'post' }
);

onBeforeUnmount(() => {
  cancelClose();
  positioner?.destroy();
});

/** Разрешает только участников текущего проекта из уже загруженного справочника. */
const projectUsers = computed<IBoardUserOption[]>(() => {
  const usersById = new Map(props.users.map(user => [user.key, user]));

  return props.memberIds
    .map(memberId => usersById.get(memberId))
    .filter((user): user is IBoardUserOption => Boolean(user));
});

// После загрузки имён размер подсказки может измениться без события прокрутки.
watch(
  [projectUsers, () => props.loading, () => props.error],
  () => {
    void positioner?.update();
  },
  { flush: 'post' }
);

watch(
  () => props.count,
  count => {
    if (count <= 0) closePopover();
  }
);
</script>

<style scoped>
.project-members-badge {
  position: relative;
  display: inline-flex;
}

.project-members-badge__trigger {
  padding: 2px 6px;
  border: 1px solid var(--border-table);
  border-radius: 5px;
  background-color: var(--surface-overlay);
  color: var(--text-secondary);
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  line-height: inherit;
  white-space: nowrap;
  cursor: default;
}

.project-members-badge__trigger:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: 2px;
}

.project-members-badge__popover {
  position: fixed;
  z-index: 2223;
  max-width: calc(100vw - 16px);
}

/* Подсказка скрывается, когда её карточка полностью уходит за край ленты. */
.project-members-badge__popover[data-popper-reference-hidden] {
  visibility: hidden;
  pointer-events: none;
}

.project-members-badge__list {
  display: flex;
  max-width: 230px;
  max-height: 180px;
  padding: 5px;
  flex-direction: column;
  align-items: flex-start;
  gap: 5px;
  overflow: auto;
  border-radius: 5px;
  background-color: var(--surface-overlay);
  box-shadow: 0 4px 9.8px #0000001c;
  border: 0.5px solid var(--border-table);
}

.project-members-badge__option {
  display: flex;
  max-width: 100%;
  padding: 3px;
  align-items: center;
  border-radius: 5px;
  background-color: var(--surface-input-secondary);
}

.project-members-badge__option :deep(.base-yui-kit),
.project-members-badge__option :deep(.badges-text) {
  max-width: 100%;
}

.project-members-badge__option :deep(.badges-text) {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-members-badge__empty {
  padding: 3px 6px;
  color: var(--text-secondary, var(--text-secondary));
  font-size: 12px;
  font-weight: 400;
}
</style>
