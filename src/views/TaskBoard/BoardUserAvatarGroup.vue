<template>
  <div
    ref="groupRef"
    class="board-user-avatar-group"
    @focusin="openPopup"
    @focusout="scheduleClose"
    @mouseenter="openPopup"
    @mouseleave="scheduleClose"
  >
    <button
      ref="triggerRef"
      class="board-user-avatar-group__trigger"
      data-testid="BoardUserAvatarGroup-Trigger"
      type="button"
      :aria-controls="popupId"
      :aria-expanded="state.isOpen"
      :aria-label="`Исполнители задачи: ${props.users.length}`"
      @click.stop="openPopup"
      @keydown.esc.stop.prevent="closePopup(true)"
    >
      <BoardUserAvatar
        v-for="user in visibleUsers"
        :key="user.key"
        class="board-user-avatar-group__avatar"
        :image="user.image"
        :name="user.value"
        :size="props.avatarSize"
      />
      <span
        v-if="hiddenUsersCount"
        aria-hidden="true"
        class="board-user-avatar-group__count"
        :style="countStyle"
      >
        +{{ hiddenUsersCount }}
      </span>
    </button>

    <Teleport to="body">
      <div
        v-if="state.isOpen"
        :id="popupId"
        ref="popupRef"
        class="board-user-avatar-group__popover"
        data-testid="BoardUserAvatarGroup-Popover"
        role="tooltip"
        :style="popupStyle"
        @click.stop
        @mouseenter="cancelClose"
        @mouseleave="scheduleClose"
      >
        <ul class="board-user-avatar-group__list">
          <li
            v-for="user in props.users"
            :key="user.key"
            class="board-user-avatar-group__user"
            :title="user.fullName"
          >
            <BoardUserAvatar
              :image="user.image"
              :name="user.value"
              :size="28"
            />
            <span class="board-user-avatar-group__user-info">
              <span class="board-user-avatar-group__login">
                {{ user.value }}
              </span>
              <span
                v-if="user.serviceNumber"
                class="board-user-avatar-group__service-number"
              >
                {{ user.serviceNumber }}
              </span>
            </span>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, reactive, ref, useId } from 'vue';
import BoardUserAvatar from './BoardUserAvatar.vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';

const props = withDefaults(
  defineProps<{
    users: IBoardUserOption[];
    avatarSize?: number;
    maxVisible?: number;
  }>(),
  {
    avatarSize: 24,
    maxVisible: 3
  }
);

const groupRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const popupRef = ref<HTMLElement | null>(null);
const popupId = `board-user-avatar-group-${useId()}`;
const state = reactive({
  isOpen: false,
  top: 0,
  left: 0
});

const visibleUsers = computed(() => props.users.slice(0, props.maxVisible));
const hiddenUsersCount = computed(() =>
  Math.max(0, props.users.length - props.maxVisible)
);
const countStyle = computed(() => ({
  '--board-user-avatar-group-size': `${props.avatarSize}px`
}));
const popupStyle = computed(() => ({
  top: `${state.top}px`,
  left: `${state.left}px`
}));

let closeTimer: ReturnType<typeof setTimeout> | null = null;
let hasGlobalListeners = false;

const cancelClose = (): void => {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
};

const updatePopupPosition = (): void => {
  if (!triggerRef.value || !popupRef.value) {
    return;
  }

  const viewportGap = 8;
  const popupGap = 5;
  const triggerRect = triggerRef.value.getBoundingClientRect();
  const popupRect = popupRef.value.getBoundingClientRect();
  const preferredLeft = triggerRect.right - popupRect.width;

  state.left = Math.min(
    Math.max(viewportGap, preferredLeft),
    window.innerWidth - popupRect.width - viewportGap
  );

  const preferredTop = triggerRect.bottom + popupGap;
  state.top =
    preferredTop + popupRect.height <= window.innerHeight - viewportGap
      ? preferredTop
      : Math.max(viewportGap, triggerRect.top - popupRect.height - popupGap);
};

const openPopup = (): void => {
  cancelClose();

  if (!state.isOpen) {
    state.isOpen = true;
    addGlobalListeners();
    nextTick(updatePopupPosition);
  }
};

const closePopup = (restoreFocus = false): void => {
  cancelClose();
  state.isOpen = false;
  removeGlobalListeners();

  if (restoreFocus) {
    triggerRef.value?.blur();
  }
};

const scheduleClose = (): void => {
  cancelClose();
  closeTimer = setTimeout(() => closePopup(), 120);
};

const handleDocumentClick = (event: MouseEvent): void => {
  const target = event.target as Node;

  if (!groupRef.value?.contains(target) && !popupRef.value?.contains(target)) {
    closePopup();
  }
};

const handleViewportChange = (): void => {
  if (state.isOpen) {
    updatePopupPosition();
  }
};

const addGlobalListeners = (): void => {
  if (hasGlobalListeners) {
    return;
  }

  document.addEventListener('click', handleDocumentClick);
  window.addEventListener('resize', handleViewportChange);
  window.addEventListener('scroll', handleViewportChange, true);
  hasGlobalListeners = true;
};

const removeGlobalListeners = (): void => {
  if (!hasGlobalListeners) {
    return;
  }

  document.removeEventListener('click', handleDocumentClick);
  window.removeEventListener('resize', handleViewportChange);
  window.removeEventListener('scroll', handleViewportChange, true);
  hasGlobalListeners = false;
};

onUnmounted(() => {
  cancelClose();
  removeGlobalListeners();
});
</script>

<style scoped>
.board-user-avatar-group {
  display: inline-flex;
  min-width: 0;
}

.board-user-avatar-group__trigger {
  display: flex;
  padding: 0 0 0 5px;
  align-items: center;
  border: 0;
  background: transparent;
  cursor: default;
}

.board-user-avatar-group__trigger:focus-visible {
  outline: 2px solid var(--border-primary-color, #9cbeff);
  outline-offset: 2px;
  border-radius: 12px;
}

.board-user-avatar-group__avatar {
  margin-left: -5px;
  border: 1.5px solid var(--white, #fff);
}

.board-user-avatar-group__count {
  display: inline-flex;
  flex: 0 0 var(--board-user-avatar-group-size);
  width: var(--board-user-avatar-group-size);
  height: var(--board-user-avatar-group-size);
  margin-left: -5px;
  align-items: center;
  justify-content: center;
  border: 1.5px solid var(--white, #fff);
  border-radius: 50%;
  background: var(--background-light-color, #f0f0f5);
  color: var(--text-neutral-color, #757d8a);
  font-size: 9px;
  font-weight: 700;
  line-height: 1;
}

.board-user-avatar-group__popover {
  position: fixed;
  z-index: 9999;
  width: min(230px, calc(100vw - 16px));
  max-height: min(240px, calc(100vh - 16px));
  padding: 5px;
  overflow-y: auto;
  border-radius: 5px;
  background: var(--white, #fff);
  box-shadow: 0 4px 9.8px #0000001c;
}

.board-user-avatar-group__list {
  display: flex;
  margin: 0;
  padding: 0;
  flex-direction: column;
  gap: 5px;
  list-style: none;
}

.board-user-avatar-group__user {
  display: flex;
  min-width: 0;
  min-height: 38px;
  padding: 5px 8px;
  align-items: center;
  gap: 8px;
  border-radius: 5px;
  background: var(--primary-hover-light-color, #eef4ff);
}

.board-user-avatar-group__user-info {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.board-user-avatar-group__login,
.board-user-avatar-group__service-number {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.board-user-avatar-group__login {
  color: var(--text-color, #181818);
  font-size: 13px;
  line-height: 17px;
}

.board-user-avatar-group__service-number {
  color: var(--text-neutral-color, #757d8a);
  font-size: 11px;
  line-height: 15px;
}
</style>
