<template>
  <section
    class="permission-group"
    :style="{ '--permission-action-count': actionColumns.length }"
  >
    <div class="permission-group__header">
      <button
        class="permission-group__header-button"
        data-tour-id="PermissionGroup-Heading"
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
            </span>
            <YToggle
              class="permission-group__action-toggle"
              type="large"
              :aria-label="getActionToggleAriaLabel(column)"
              :disabled="disabled"
              :model-value="isAnyActionPermissionSelected(column.action)"
              :title="
                disabled ? disabledReason : getActionToggleAriaLabel(column)
              "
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
            <th class="permission-group__resource-heading">
              {{ resourceHeading }}
            </th>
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
  resourceHeading: 'Наименование раздела',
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
/** Показывает столбцы существующих действий в стабильном порядке каталога. */
const actionColumns = computed<IPermissionActionColumn[]>(
  (): IPermissionActionColumn[] => {
    // Особое название персонального доступа сохраняется для существующей категории.
    if (isClientAccess.value)
      return [{ action: 'view', title: 'Полный доступ' }];

    const columns: IPermissionActionColumn[] = [
      { action: 'view', title: 'Просмотр' },
      { action: 'create', title: 'Создание' },
      { action: 'update', title: 'Изменение' },
      { action: 'archive', title: 'Архивирование' },
      { action: 'attach', title: 'Прикрепление' },
      { action: 'detach', title: 'Открепление' }
    ];

    // Убираются только пустые столбцы: набор прав и обработчики не изменяются.
    return columns.filter(column => hasActionPermissions(column.action));
  }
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
  --permission-resource-width: 516px;
  --permission-resource-min-width: 300px;
  --permission-action-width: 130px;
  --permission-action-gap: 30px;
  --permission-action-track-width: calc(
    var(--permission-action-width) + var(--permission-action-gap)
  );
  --permission-actions-width: max(
    0px,
    calc(
      var(--permission-action-count) * var(--permission-action-track-width) -
        var(--permission-action-gap)
    )
  );
  --permission-group-padding: 20px;
  --permission-resource-indent: 90px;
  --permission-heading-height: 40px;
  overflow-x: auto;
  border-radius: 5px;
  background: var(--surface-overlay);
}

.permission-group__header {
  box-sizing: border-box;
  width: 100%;
  min-width: calc(
    var(--permission-resource-min-width) + var(--permission-actions-width) + 2 *
      var(--permission-group-padding)
  );
  display: grid;
  grid-template-columns:
    minmax(
      var(--permission-resource-min-width),
      var(--permission-resource-width)
    )
    var(--permission-actions-width);
  align-items: center;
  padding: 0 var(--permission-group-padding);
  border: 0;
  color: var(--text-primary);
  background: transparent;
  text-align: left;
}

.permission-group__header-button {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 30px;
  padding: 20px 0;
  border: 0;
  color: inherit;
  background: transparent;
  cursor: pointer;
  text-align: left;
  font-family: inherit;
}

.permission-group__header-button :deep(.accordion-button) {
  box-sizing: border-box;
  flex-shrink: 0;
  border: 0.5px solid var(--border-table);
  --accordion-button-background-color: var(--surface-input-secondary);
}

.permission-group__header-button:focus-visible {
  outline: 2px solid var(--border-hover);
  outline-offset: -2px;
  border-radius: 5px;
}

.permission-group__action-permissions {
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(
    var(--permission-action-count),
    var(--permission-action-width)
  );
  column-gap: var(--permission-action-gap);
  align-items: center;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

.permission-group__action-control {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.permission-group__action-label {
  white-space: nowrap;
}

.permission-group__title {
  font-size: 18px;
  font-weight: 700;
  line-height: 20px;
}

.permission-group__table-wrapper {
  box-sizing: border-box;
  min-width: calc(
    var(--permission-resource-min-width) + var(--permission-actions-width) + 2 *
      var(--permission-group-padding)
  );
  container-type: inline-size;
  padding: 0 var(--permission-group-padding) 10px;
}

.permission-group__table thead {
  position: relative;
}

/* Линия следует за высотой заголовка и продолжается до края контейнера. */
.permission-group__table thead::after {
  position: absolute;
  top: 100%;
  left: var(--permission-resource-indent);
  width: calc(100cqw - var(--permission-resource-indent));
  height: 2px;
  background: color-mix(
    in srgb,
    var(--border-table) 50%,
    var(--surface-overlay)
  );
  content: '';
  pointer-events: none;
}

.permission-group__table {
  width: min(
    100%,
    calc(var(--permission-resource-width) + var(--permission-actions-width))
  );
  min-width: calc(
    var(--permission-resource-min-width) + var(--permission-actions-width)
  );
  table-layout: fixed;
  border: 0;
  border-collapse: collapse;
}

.permission-group__table th,
.permission-group__table td {
  padding: 10px;
  border: 0;
  text-align: center;
  vertical-align: middle;
}

.permission-group__table th {
  padding: 0 10px 20px;
  height: var(--permission-heading-height);
  box-sizing: border-box;
  color: var(--text-primary);
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}

/* Отступ после линии входит только в первую строку; шаг остальных — 52px. */
.permission-group__table tbody tr:first-child td {
  padding-top: 20px;
}

.permission-group__table th:not(:first-child) {
  width: var(--permission-action-track-width);
  box-sizing: border-box;
}

/* Ячейка содержит блок 130px и промежуток 30px; после последнего блока его нет. */
.permission-group__table th:not(:first-child),
.permission-group__table td:not(:first-child) {
  padding-left: 0;
  padding-right: var(--permission-action-gap);
}

.permission-group__table th:not(:first-child):last-child {
  width: var(--permission-action-width);
}

.permission-group__table th:not(:first-child):last-child,
.permission-group__table td:not(:first-child):last-child {
  padding-right: 0;
}

.permission-group__resource-heading,
.permission-group__resource {
  padding-left: var(--permission-resource-indent) !important;
  text-align: left !important;
}

.permission-group__resource-heading {
  color: var(--text-primary) !important;
  font-weight: 600 !important;
}

.permission-group__resource span,
.permission-group__subsection span {
  display: inline-block;
  font-size: 16px;
  line-height: 20px;
}

.permission-group__resource {
  color: var(--text-primary);
  font-weight: 600;
}

.permission-group__subsection td {
  padding-left: var(--permission-resource-indent);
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
  color: var(--text-primary);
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
}

@media (max-width: 720px) {
  .permission-group {
    --permission-resource-width: 260px;
    --permission-resource-min-width: 220px;
    --permission-group-padding: 12px;
    --permission-resource-indent: 72px;
  }

  .permission-group__header-button {
    gap: 12px;
  }

  .permission-group__resource-heading,
  .permission-group__resource,
  .permission-group__subsection td {
    padding-left: var(--permission-resource-indent) !important;
  }

  .permission-group__action-permissions,
  .permission-group__table th {
    font-size: 14px;
  }
}
</style>
