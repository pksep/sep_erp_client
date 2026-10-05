<template>
  <span class="project-members-badge">
    <button
      class="project-members-badge__trigger"
      data-tour-id="ProjectMembersBadge-Button-Uchastnikov-1"
      type="button"
      :aria-label="`Показать участников проекта: ${props.count}`"
      :data-testid="props.dataTestid"
      @click.stop
    >
      {{ props.count }} участников
    </button>

    <span
      v-if="props.count > 0"
      class="project-members-badge__popover"
      data-testid="ProjectMembersBadge-Popover"
      role="tooltip"
      @click.stop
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
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { IBoardUserOption } from '@/stores/task-board-projects';

const props = withDefaults(
  defineProps<{
    count: number;
    memberIds?: string[];
    users?: IBoardUserOption[];
    loading?: boolean;
    error?: string;
    dataTestid?: string;
  }>(),
  {
    memberIds: () => [],
    users: () => [],
    loading: false,
    error: '',
    dataTestid: 'ProjectMembersBadge'
  }
);

const projectUsers = computed(() => {
  const usersById = new Map(props.users.map(user => [user.key, user]));

  return props.memberIds
    .map(memberId => usersById.get(memberId))
    .filter((user): user is IBoardUserOption => Boolean(user));
});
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
  position: absolute;
  z-index: 2223;
  top: 100%;
  left: 0;
  padding-top: 4px;
  visibility: hidden;
  opacity: 0;
  transition:
    opacity 0.2s ease,
    visibility 0.2s ease;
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

.project-members-badge:hover .project-members-badge__popover,
.project-members-badge:focus-within .project-members-badge__popover {
  visibility: visible;
  opacity: 1;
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
