<template>
  <section class="permission-group">
    <div class="permission-group__header">
      <button
        class="permission-group__header-button"
        type="button"
        :aria-expanded="state.isOpen"
        @click="toggle"
      >
        <AccordionButton :is-open="state.isOpen" />
        <span class="permission-group__title">{{ title }}</span>
      </button>

      <div v-if="!isClientAccess" class="permission-group__action-permissions">
        <div
          v-for="column in actionColumns"
          :key="column.action"
          class="permission-group__action-control"
        >
          <template v-if="hasActionPermissions(column.action)">
            <span class="permission-group__action-label">
              {{ column.title }}
              <small v-if="isActionPartiallySelected(column.action)">
                часть
              </small>
            </span>
            <YToggle
              class="permission-group__action-toggle"
              type="large"
              :aria-label="getActionToggleAriaLabel(column)"
              :disabled="disabled"
              :model-value="isAnyActionPermissionSelected(column.action)"
              :title="disabled ? disabledReason : undefined"
              @update:model-value="
                enabled => handleActionToggle(column.action, enabled)
              "
            />
          </template>
        </div>
      </div>
    </div>

    <div v-if="state.isOpen" class="permission-group__table-wrapper">
      <table class="permission-group__table">
        <thead>
          <tr>
            <th class="permission-group__resource-heading">Раздел</th>
            <th v-for="column in actionColumns" :key="column.action">
              {{ column.title }}
            </th>
          </tr>
        </thead>
        <tbody>
          <template v-for="item in resources" :key="item.resource.id">
            <tr
              v-if="item.resource.permissions.length === 0"
              class="permission-group__subsection"
            >
              <td :colspan="actionColumns.length + 1">
                <span :style="getResourceIndent(item.depth)">
                  {{ item.resource.title }}
                </span>
              </td>
            </tr>
            <tr v-else>
              <td class="permission-group__resource">
                <span :style="getResourceIndent(item.depth)">
                  {{ item.resource.title }}
                </span>
              </td>
              <td v-for="column in actionColumns" :key="column.action">
                <YToggle
                  v-if="getPermissionId(item.resource, column.action)"
                  class="permission-group__toggle"
                  type="large"
                  :aria-label="`${item.resource.title}: ${column.title}`"
                  :disabled="disabled"
                  :model-value="
                    isPermissionSelected(
                      getPermissionId(item.resource, column.action)
                    )
                  "
                  :title="disabled ? disabledReason : undefined"
                  @update:model-value="
                    value =>
                      handlePermissionToggle(
                        getPermissionId(item.resource, column.action),
                        value
                      )
                  "
                />
                <span v-else class="permission-group__not-applicable">—</span>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  IPermissionActionColumn,
  IPermissionGroupEmit,
  IPermissionGroupProps
} from '@/components/RoliUser/interface/interface';
import {
  IPermissionCatalogItem,
  TPermissionAction
} from '@/stores/interfaces/permissions/interface';
import AccordionButton from '@/UI/AccordionButton.vue';
import { computed, reactive } from 'vue';

defineOptions({
  name: 'PermissionGroup'
});

const props = withDefaults(defineProps<IPermissionGroupProps>(), {
  disabled: false,
  disabledReason: '',
  firstOpen: false
});
const emit = defineEmits<IPermissionGroupEmit>();

const isClientAccess = computed(
  () =>
    props.resources.length === 1 &&
    props.resources[0].resource.code === 'chat.clients'
);
const actionColumns = computed<IPermissionActionColumn[]>(() =>
  isClientAccess.value
    ? [{ action: 'view', title: 'Полный доступ' }]
    : [
        { action: 'view', title: 'Просмотр' },
        { action: 'create', title: 'Создание' },
        { action: 'update', title: 'Изменение' },
        { action: 'archive', title: 'Архивирование' },
        { action: 'attach', title: 'Прикрепление' },
        { action: 'detach', title: 'Открепление' }
      ]
);

const state = reactive({
  isOpen: props.firstOpen
});

/** Возвращает разрешения одного действия во всех строках текущей категории. */
const getActionPermissionIds = (action: TPermissionAction): number[] =>
  props.resources.flatMap(item =>
    item.resource.permissions
      .filter(permission => permission.action === action)
      .map(permission => permission.id)
  );

/** Проверяет наличие указанного действия хотя бы в одной строке категории. */
const hasActionPermissions = (action: TPermissionAction): boolean =>
  getActionPermissionIds(action).length > 0;

/** Показывает, выбрано ли хотя бы одно разрешение указанного действия. */
const isAnyActionPermissionSelected = (action: TPermissionAction): boolean =>
  getActionPermissionIds(action).some(permissionId =>
    props.selectedPermissionIds.includes(permissionId)
  );

/** Показывает, выбраны ли все существующие разрешения указанного действия. */
const isEntireActionSelected = (action: TPermissionAction): boolean => {
  const permissionIds = getActionPermissionIds(action);
  return (
    permissionIds.length > 0 &&
    permissionIds.every(permissionId =>
      props.selectedPermissionIds.includes(permissionId)
    )
  );
};

/** Обозначает частично заполненный столбец разрешений. */
const isActionPartiallySelected = (action: TPermissionAction): boolean =>
  isAnyActionPermissionSelected(action) && !isEntireActionSelected(action);

/** Формирует понятное название массового переключателя для скринридера. */
const getActionToggleAriaLabel = (column: IPermissionActionColumn): string => {
  let selectionState = 'права не выбраны';
  if (isEntireActionSelected(column.action)) {
    selectionState = 'выбраны все права';
  } else if (isActionPartiallySelected(column.action)) {
    selectionState = 'выбрана часть прав';
  }
  return `${props.title}, ${column.title.toLowerCase()}: ${selectionState}`;
};

/** Открывает или закрывает таблицу выбранной группы. */
const toggle = (): void => {
  // Состояние раскрытия не влияет на выбранные разрешения.
  state.isOpen = !state.isOpen;
};

/** Возвращает идентификатор действия ресурса или 0, если оно не поддерживается. */
const getPermissionId = (
  resource: IPermissionCatalogItem,
  action: TPermissionAction
): number => {
  // Каталог гарантирует уникальность пары resource/action.
  return (
    resource.permissions.find(permission => permission.action === action)?.id ??
    0
  );
};

/** Проверяет локальное состояние выбранного разрешения. */
const isPermissionSelected = (permissionId: number): boolean => {
  // Нулевой идентификатор означает отсутствие действия в каталоге.
  return permissionId > 0 && props.selectedPermissionIds.includes(permissionId);
};

/** Передаёт изменение переключателя родительской странице. */
const handlePermissionToggle = (
  permissionId: number,
  enabled: boolean
): void => {
  // Disabled-переключатель не должен менять локальное состояние программно.
  if (props.disabled || permissionId <= 0) return;
  // Родитель хранит единый набор идентификаторов всей роли.
  emit('toggle-permission', permissionId, enabled);
};

/** Передаёт массовое изменение одного столбца разрешений категории. */
const handleActionToggle = (
  action: TPermissionAction,
  enabled: boolean
): void => {
  const permissionIds = getActionPermissionIds(action);
  if (props.disabled || permissionIds.length === 0) return;
  emit('toggle-action-permissions', permissionIds, enabled);
};

/** Формирует отступ для отображения вложенности ресурсов. */
const getResourceIndent = (depth: number): Record<string, string> => {
  // Каждый уровень каталога добавляет небольшой визуальный отступ.
  return { paddingLeft: `${Math.max(depth, 0) * 18}px` };
};
</script>

<style scoped>
.permission-group {
  overflow: hidden;
  border-radius: 10px;
  background: var(--surface-overlay);
}

.permission-group__header {
  width: 100%;
  display: grid;
  grid-template-columns: 34% 66%;
  align-items: center;
  padding: 0 32px;
  border: 0;
  color: var(--text-primary);
  background: transparent;
  text-align: left;
}

.permission-group__header-button {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 24px 0;
  border: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
  text-align: left;
}

.permission-group__action-permissions {
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  align-items: center;
  color: var(--gray-500);
  font-size: 13px;
  font-weight: 600;
}

.permission-group__action-control {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.permission-group__action-label {
  white-space: nowrap;
}

.permission-group__action-label small {
  color: inherit;
  font: inherit;
}

.permission-group__title {
  font-size: 20px;
  font-weight: 700;
}

.permission-group__table-wrapper {
  overflow-x: auto;
  padding: 0 32px 28px;
}

.permission-group__table {
  width: 100%;
  min-width: 1040px;
  table-layout: fixed;
  border-collapse: collapse;
}

.permission-group__table th,
.permission-group__table td {
  padding: 13px 10px;
  border-top: 1px solid var(--border-table);
  text-align: center;
  vertical-align: middle;
}

.permission-group__table th {
  color: var(--gray-500);
  font-size: 13px;
  font-weight: 600;
}

.permission-group__resource-heading,
.permission-group__resource {
  width: 34%;
  text-align: left !important;
}

.permission-group__resource span,
.permission-group__subsection span {
  display: inline-block;
}

.permission-group__subsection td {
  color: var(--gray-500);
  font-weight: 700;
  text-align: left;
  background: color-mix(
    in srgb,
    var(--surface-overlay) 92%,
    var(--border-table)
  );
}

.permission-group__not-applicable {
  color: var(--gray-500);
}

.permission-group__toggle {
  width: fit-content;
  margin-inline: auto;
}

.permission-group
  :deep(.toggle-yui-kit-input:disabled + label.toggle-yui-kit-label),
.permission-group
  :deep(.toggle-yui-kit-input:checked:disabled + label.toggle-yui-kit-label) {
  cursor: not-allowed;
  opacity: 0.65;
}

@media (max-width: 720px) {
  .permission-group__header {
    display: flex;
    align-items: flex-start;
    flex-direction: column;
    gap: 0;
    padding-bottom: 20px;
  }

  .permission-group__header-button {
    width: 100%;
  }

  .permission-group__action-permissions {
    width: 100%;
    display: flex;
    flex-wrap: wrap;
    gap: 14px 22px;
    justify-content: flex-start;
  }

  .permission-group__action-control {
    flex-direction: row;
    gap: 8px;
  }
}
</style>
