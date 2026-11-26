<template>
  <section class="project-task-permissions">
    <div
      v-for="role in roles"
      :key="role.key"
      class="short-information__category"
      role="group"
      :aria-label="role.label"
    >
      <h4 class="short-information__category-title">{{ role.label }}</h4>

      <div
        v-for="direction in directions"
        :key="direction.key"
        class="project-task-permissions__field"
      >
        <span>{{ direction.label }}</span>
        <YBaseFilter
          title=""
          is-posible-to-clear
          is-search
          is-show-mini-options
          is-use-anchor
          :aria-label="direction.label"
          :data-testid="`${dataTestid}-${role.key}-${direction.key}`"
          :default-option="
            role.key === 'otherMember' ? 'Ни одной колонки' : 'Все колонки'
          "
          :disabled="loading"
          :model-value="moveSelection(role.key, direction.key)"
          :options="
            role.key === 'otherMember' ? otherMemberMoveOptions : moveOptions
          "
          @update:model-value="
            value => setMoveColumns(role.key, direction.key, value)
          "
        />
      </div>

      <div class="project-task-permissions__field">
        <span>Можно менять атрибуты</span>
        <YBaseFilter
          aria-label="Можно менять атрибуты"
          default-option="Нет"
          title=""
          is-use-anchor
          :data-testid="`${dataTestid}-${role.key}-Attributes`"
          :is-posible-to-clear="false"
          :model-value="
            permissions?.[role.key]?.canEditAttributes ??
            role.key === 'controller'
              ? 'yes'
              : 'no'
          "
          :options="yesNo"
          @update:model-value="
            value =>
              setRoleRule(role.key, { canEditAttributes: value === 'yes' })
          "
        />
      </div>
    </div>

    <div
      aria-label="Создание задач"
      class="short-information__category"
      role="group"
    >
      <h4 class="short-information__category-title">Создание задач</h4>
      <div class="project-task-permissions__field">
        <span>Кто может создавать задачи</span>
        <YBaseFilter
          aria-label="Кто может создавать задачи"
          default-option="Никто"
          title=""
          is-search
          is-show-mini-options
          is-use-anchor
          :data-testid="`${dataTestid}-CreationUsers`"
          :model-value="creationUserKeys"
          :options="users"
          @update:model-value="setCreationUsers"
        >
          <template v-if="isEveryoneSelected" #header>
            <YBadges text="Все" type="default" disabled />
          </template>
        </YBaseFilter>
      </div>

      <p
        v-if="permissions?.createRules?.length"
        class="project-task-permissions__hint"
      >
        Ранее настроенные ограничения по колонкам действуют до изменения списка.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Badges as YBadges } from '@pksep/yui';
import { normalizeTaskPermissionRules } from './utils/project-task-permissions';
import type {
  ITaskPermissionRules,
  IProjectTaskRoleRule,
  IProjectTaskPermissionSettingsProps,
  TProjectTaskMoveDirection,
  TProjectTaskRole
} from './interface/project-task-permissions';

const props = defineProps<IProjectTaskPermissionSettingsProps>();
const permissions = defineModel<ITaskPermissionRules | null>({
  required: true
});
const roles = [
  { key: 'assignee', label: 'Исполнитель' },
  { key: 'responsible', label: 'Ответственный' },
  { key: 'controller', label: 'Контроллер' },
  { key: 'otherMember', label: 'Остальные участники проекта' }
] as const;
const directions = [
  { key: 'moveToColumnIds', label: 'Может переносить в колонки' },
  { key: 'moveFromColumnIds', label: 'Может переносить из колонок' }
] as const;
const yesNo = [
  { key: 'yes', value: 'Да' },
  { key: 'no', value: 'Нет' }
];
const moveOptions = computed(() => [
  { key: 'none', value: 'Ни одной колонки' },
  ...props.columns
]);

const otherMemberMoveOptions = computed(
  (): IProjectTaskPermissionSettingsProps['columns'] => [
    { key: 'all', value: 'Все колонки' },
    ...props.columns
  ]
);

const creationUserKeys = computed((): string[] => {
  const saved =
    permissions.value?.createUserIds ??
    permissions.value?.createRules?.flatMap(rule => rule.userIds);

  if (saved == null) return props.users.map(user => user.key);
  const allowed = new Set(saved.map(String));

  return props.users
    .filter(user => allowed.has(user.key))
    .map(user => user.key);
});

const isEveryoneSelected = computed(
  (): boolean =>
    (permissions.value?.createUserIds == null &&
      permissions.value?.createRules == null) ||
    (props.users.length > 0 &&
      creationUserKeys.value.length === props.users.length)
);

/** Значения списка всегда сохраняются как уникальные числовые идентификаторы. */
function selectedIds(value: string | string[]): number[] {
  const values = Array.isArray(value) ? value : [value];

  return [
    ...new Set(values.map(Number).filter(id => Number.isInteger(id) && id > 0))
  ];
}

/** Различает выбор всех колонок и явный запрет. */
function moveSelection(
  role: TProjectTaskRole,
  direction: TProjectTaskMoveDirection
): string[] {
  const ids = permissions.value?.[role]?.[direction];

  if (role === 'otherMember') {
    return ids === null ? ['all'] : ids?.map(String) ?? [];
  }

  return ids == null ? [] : ids.length ? ids.map(String) : ['none'];
}

/** Изменяет только правила выбранной роли. */
function setRoleRule(
  role: TProjectTaskRole,
  patch: Partial<IProjectTaskRoleRule>
): void {
  permissions.value = normalizeTaskPermissionRules({
    ...permissions.value,
    [role]: { ...permissions.value?.[role], ...patch }
  });
}

/** Пункт «Ни одной» исключает конкретные колонки, но не мешает выбрать их позже. */
function setMoveColumns(
  role: TProjectTaskRole,
  direction: TProjectTaskMoveDirection,
  value: string | string[]
): void {
  const keys = Array.isArray(value) ? value : [value];
  const ids = selectedIds(keys);

  if (role === 'otherMember') {
    const wasAll = permissions.value?.otherMember?.[direction] === null;

    setRoleRule(role, {
      [direction]:
        keys.includes('all') && !wasAll ? null : ids.length ? ids : undefined
    });
    return;
  }

  const wasNoColumns = permissions.value?.[role]?.[direction]?.length === 0;

  setRoleRule(role, {
    [direction]:
      keys.includes('none') && !wasNoColumns ? [] : ids.length ? ids : null
  });
}

/** Все галочки оставляют доступ всем участникам; пустой список закрывает создание. */
function setCreationUsers(value: string | string[]): void {
  const selected = new Set(selectedIds(value));
  const ids = props.users
    .map(user => Number(user.key))
    .filter(id => selected.has(id));

  permissions.value = normalizeTaskPermissionRules({
    ...permissions.value,
    createUserIds:
      ids.length === props.users.length && ids.length > 0 ? null : ids,
    createRules: null
  });
}
</script>

<style scoped>
@import url('@/assets/style/short-information.css');

.project-task-permissions,
.project-task-permissions__field {
  display: grid;
  gap: 8px;
  min-width: 0;
}

.project-task-permissions {
  gap: 20px;
}

.short-information__category {
  gap: 10px;
  min-width: 0;
}

.short-information__category-title {
  line-height: 22px;
}

.project-task-permissions__hint {
  margin: 0;
  color: var(--text-secondary);
}
</style>
