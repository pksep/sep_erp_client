<template>
  <YTable
    class="task-table"
    data-testid="TaskTable-Table"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <col v-if="props.inModal" style="width: 50px" />
      <col v-if="props.inModal" style="width: 60px" />
      <col :style="{ width: props.inModal ? '75px' : '65px' }" />
      <col :style="{ width: props.inModal ? '90px' : '80px' }" />
      <col :style="{ width: props.inModal ? '70px' : '70px' }" />
      <col :style="{ width: props.inModal ? '100px' : '160px' }" />
      <col :style="{ width: props.inModal ? '250px' : '120px' }" />
      <col
        v-if="props.showStatus"
        :style="{ width: props.inModal ? '120px' : '145px' }"
      />
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskTable-Tr">
        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Checkbox" />

        <YTableTh v-if="props.inModal" data-testid="TaskTable-Th-Number"
          >№</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-NumberPZ"
          data-tour-id="ProductionTaskTable-thPZNumber"
          >Номер ПЗ</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-DateCreate"
          data-tour-id="ProductionTaskTable-thDateCreate"
          >Дата создания</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-TypePZ"
          data-tour-id="ProductionTaskTable-thType"
          >ПЗ на Сборку /МО</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-DateDone"
          data-tour-id="ProductionTaskTable-thDueDate"
          >Дата выполнения</YTableTh
        >

        <YTableTh
          data-testid="TaskTable-Th-Description"
          data-tour-id="ProductionTaskTable-thDescription"
          >Описание</YTableTh
        >

        <YTableTh
          v-if="props.showStatus"
          data-testid="TaskTable-Th-Status"
          data-tour-id="ProductionTaskTable-thStatus"
        >
          Статус
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template v-if="isSearch" #search>
      <YSearch
        v-model="state.searchValue"
        class="task-table__search"
        data-tour-id="ProductionTaskTable-Search"
        placeholder="Поиск по обозначению, наименованию и номеру ПЗ"
        show-history
        @choosed="handleSearch"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          data-testid="TaskTable-Tbody-SkeletonRow"
        >
          <YTableTd
            v-for="column in skeletonColumnsCount"
            :key="column"
            class="center"
            :data-testid="`TaskTable-Tbody-SkeletonRow${row}-Cell${column}`"
          >
            <YSkeleton class="task-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="{ item, level, hasChildren, rootIndex } of productionTaskRows"
          :key="item.id"
          data-testid="TaskTable-Tbody-Tr"
          :class="{
            'td-row': true,
            'td-row-all': item.id === state.selectItem?.id,
            'task-table__row_child': level === 2,
            'task-table__row_dragging': item.id === state.draggedSubtaskId,
            tooltip: true
          }"
          :draggable="level === 2 && !props.inModal"
          @click="click(item)"
          @dblclick="dbClick(item)"
          @dragend="resetSubtaskDrag"
          @dragover.prevent="handleSubtaskDragOver(item, $event)"
          @dragstart="handleSubtaskDragStart(item)"
          @drop.prevent="handleSubtaskDrop(item)"
        >
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
            @click.stop
          >
            <YCheckbox
              size="small"
              :model-value="state.selectItem?.id === item.id"
              @update:model-value="() => click(item)"
            />
          </YTableTd>
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
          >
            {{ rootIndex + 1 }}
          </YTableTd>
          <YTableTd class="center" data-testid="TaskTable-Td-NumberPZ">
            <div class="task-table__number">
              <YIcon
                v-if="level === 1"
                class="task-table__chevron"
                name="chevron-down"
                :class="{
                  'task-table__chevron_open': state.expandedParentIds[item.id],
                  'task-table__chevron_hidden': !hasChildren
                }"
                @click.stop="hasChildren && toggleParent(item.id)"
              />
              <YIcon
                v-else
                class="task-table__drag-handle"
                color="var(--text-light-color)"
                name="move"
              />
              <span>
                {{
                  getProductionTaskDisplayNumber(
                    item.id,
                    item.parent_production_task_id,
                    item.subtask_order
                  )
                }}
              </span>
            </div>
          </YTableTd>
          <YTableTd
            class="center"
            data-testid="TaskTable-Td-DateCreate"
            style="padding-inline: 0"
          >
            {{
              item.createdAt
                ? new Date(item.createdAt).toLocaleDateString('ru-RU')
                : '—'
            }}
          </YTableTd>

          <YTableTd data-testid="TaskTable-Td-TaskType">
            <div class="center_block">
              <YBadges
                type="contrast-blue"
                disabled
                readonly
                :text="
                  item.working_type === StockOrderType.metall ? 'МО' : 'СБ'
                "
              />
            </div>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="TaskTable-Td-DueDate"
            @dblclick.stop
          >
            <span v-if="!props.showStatus || props.inModal">
              {{ new Date(item.due_data).toLocaleDateString('ru-RU') }}
            </span>
            <DueCalendar
              v-else
              data-testid="TaskTable-Td-DueCalendar"
              :date="String(item.due_data)"
              :production-task-id="item.id"
            />
          </YTableTd>

          <YTableTd data-testid="TaskTable-Td-Description">{{
            item.description
          }}</YTableTd>

          <YTableTd
            v-if="props.showStatus"
            class="center"
            data-testid="TaskTable-Td-Status"
            @click.stop
            @dblclick.stop
          >
            <div v-if="props.inModal || item.ban" class="task-table__wrapper">
              <YBadges
                disabled
                :text="item.ban ? 'В архиве' : 'Действущий'"
                :type="item.ban ? 'pink' : 'green'"
              />
            </div>
            <div v-else class="task-table__wrapper">
              <SelectStatus
                :key="`${item.id}-${state.statusSelectVersions[item.id] || 0}`"
                data-testid="TaskTable-Td-StatusSelect"
                :model-value="item.ban"
                @change="value => changeBan(item, value)"
              />
            </div>
          </YTableTd>
        </YTableRow>
      </template>

      <YTableRow
        v-if="props.isPaginating && !props.isLoading"
        data-testid="TaskTable-Tbody-PaginationSkeletonRow"
      >
        <YTableTd
          v-for="column in skeletonColumnsCount"
          :key="column"
          class="center"
          :data-testid="`TaskTable-Tbody-PaginationSkeletonCell${column}`"
        >
          <YSkeleton class="task-table__skeleton" />
        </YTableTd>
      </YTableRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ProductionTaskListItemZodType,
  ProductionTaskSubtaskOrderChangeZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import DueCalendar from '@/views/Production/ProductionTask/DueCalendar.vue';
import SelectStatus from '@/views/Production/ProductionTask/SelectStatus.vue';
import {
  IProductionTaskTableDisplayRow,
  ITaskTableEmit
} from '@/components/ProductionTask/interface';
import { ITableLoadProps, ITableProps } from '@/UI/interfaces/interfaces';
import { showMessage } from '@/utils';
import { getProductionTaskDisplayNumber } from '@/utils/production-task';

const SKELETON_ROWS_COUNT = 25;

interface ITaskTableProps extends ITableProps, ITableLoadProps {
  showStatus: boolean;
  status?: StatusProductionTaskEnum;
  style?: string;
  responsibleUserIds?: number | number[];
  productionOperationType?: StockOrderType;
  productionTaskCount?: number;
  productionTasks?: ProductionTaskListItemZodType[];
  inModal?: boolean;
  isSearch?: boolean;
}

const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true,
  status: StatusProductionTaskEnum.active,
  inModal: false,
  isSearch: false,
  productionTaskCount: 0,
  productionTasks: () => [],
  isLoading: false,
  isPaginating: false
});
const emits = defineEmits<ITaskTableEmit>();

const state = reactive({
  selectItem: null,
  currentPage: 0,
  searchValue: props.searchValue || '',
  draggedSubtaskId: null as number | null,
  draggedParentProductionTaskId: null as number | null,
  expandedParentIds: {} as Record<number, boolean>,
  statusSelectVersions: {} as Record<number, number>
});

/**
 * Группирует плоский ответ API в видимые строки accordion без повторных поисков.
 */
const productionTaskRows = computed((): IProductionTaskTableDisplayRow[] => {
  const rootIds = new Set(
    props.productionTasks
      .filter(item => !item.parent_production_task_id)
      .map(item => item.id)
  );
  const childrenByParentId = new Map<number, ProductionTaskListItemZodType[]>();

  for (const item of props.productionTasks) {
    if (!item.parent_production_task_id) continue;

    const children =
      childrenByParentId.get(item.parent_production_task_id) || [];
    children.push(item);
    childrenByParentId.set(item.parent_production_task_id, children);
  }

  const rows: IProductionTaskTableDisplayRow[] = [];
  let rootIndex = 0;

  for (const item of props.productionTasks) {
    if (item.parent_production_task_id) {
      // Ребёнок без родителя в текущей странице остаётся доступен как отдельная строка.
      if (!rootIds.has(item.parent_production_task_id)) {
        rows.push({ item, level: 2, hasChildren: false, rootIndex });
        rootIndex++;
      }
      continue;
    }

    const children = childrenByParentId.get(item.id) || [];
    rows.push({
      item,
      level: 1,
      hasChildren: children.length > 0,
      rootIndex
    });

    if (state.expandedParentIds[item.id]) {
      for (const child of children) {
        rows.push({
          item: child,
          level: 2,
          hasChildren: false,
          rootIndex
        });
      }
    }

    rootIndex++;
  }

  return rows;
});

/** Переключает отображение под-ПЗ выбранного родителя. */
const toggleParent = (productionTaskId: number): void => {
  state.expandedParentIds[productionTaskId] =
    !state.expandedParentIds[productionTaskId];
};

/**
 * Начинает перенос дочернего ПЗ и запоминает его семейство.
 * @param item - переносимое под-ПЗ
 */
const handleSubtaskDragStart = (item: ProductionTaskListItemZodType): void => {
  if (!item.parent_production_task_id || props.inModal) return;

  // Корневое ПЗ никогда не становится drag-источником.
  state.draggedSubtaskId = item.id;
  state.draggedParentProductionTaskId = item.parent_production_task_id;
};

/**
 * Разрешает drop только над ребёнком того же родителя.
 * @param item - строка под курсором
 * @param event - нативное drag-событие
 */
const handleSubtaskDragOver = (
  item: ProductionTaskListItemZodType,
  event: DragEvent
): void => {
  const isSameFamily =
    Boolean(item.parent_production_task_id) &&
    item.parent_production_task_id === state.draggedParentProductionTaskId;

  // dropEffect визуально сообщает о запрете переноса между семьями.
  if (event.dataTransfer)
    event.dataTransfer.dropEffect = isSameFamily ? 'move' : 'none';
};

/**
 * Формирует полный новый порядок детей и передаёт его странице.
 * @param target - под-ПЗ, перед которым размещается переносимая строка
 */
const handleSubtaskDrop = (target: ProductionTaskListItemZodType): void => {
  const parentProductionTaskId = state.draggedParentProductionTaskId;
  const draggedSubtaskId = state.draggedSubtaskId;

  if (
    !parentProductionTaskId ||
    !draggedSubtaskId ||
    target.parent_production_task_id !== parentProductionTaskId ||
    target.id === draggedSubtaskId
  ) {
    resetSubtaskDrag();
    return;
  }

  const childProductionTaskIds = props.productionTasks
    .filter(item => item.parent_production_task_id === parentProductionTaskId)
    .map(item => item.id);
  const oldIndex = childProductionTaskIds.indexOf(draggedSubtaskId);
  const newIndex = childProductionTaskIds.indexOf(target.id);

  if (oldIndex < 0 || newIndex < 0) {
    resetSubtaskDrag();
    return;
  }

  // Переставляется только id внутри полного массива активных детей.
  childProductionTaskIds.splice(oldIndex, 1);
  childProductionTaskIds.splice(newIndex, 0, draggedSubtaskId);
  const change: ProductionTaskSubtaskOrderChangeZodType = {
    parentProductionTaskId,
    childProductionTaskIds
  };

  emits('reorder-subtasks', change);
  resetSubtaskDrag();
};

/** Очищает временное состояние drag-and-drop. */
const resetSubtaskDrag = (): void => {
  state.draggedSubtaskId = null;
  state.draggedParentProductionTaskId = null;
};

/**
 * Возвращает количество skeleton-ячеек по текущему набору видимых колонок
 */
const skeletonColumnsCount = computed((): number => {
  // Базовые колонки строки: номер ПЗ, дата создания, тип, дата выполнения, описание.
  let columnsCount = 5;

  // В модальном режиме добавляются checkbox и порядковый номер.
  if (props.inModal) columnsCount += 2;

  // Колонка статуса отображается только при включенном showStatus.
  if (props.showStatus) columnsCount += 1;

  return columnsCount;
});

/**
 * Пробрасывает состояние доступности пагинации в родительский компонент
 * @param isCanPaginate - флаг возможности загрузить следующую страницу
 */
const unmountPaginate = (isCanPaginate: boolean): void =>
  emits('unmount-paginate', isCanPaginate);

/**
 * Запрашивает перевод производственного задания в архив
 * @param item - производственное задание из строки таблицы
 * @param nextBan - выбранное пользователем состояние архива
 */
const changeBan = (
  item: ProductionTaskListItemZodType,
  nextBan: boolean
): void => {
  // Возвращаем визуальный контрол к подтверждённому сервером значению.
  state.statusSelectVersions[item.id] =
    (state.statusSelectVersions[item.id] || 0) + 1;

  if (!nextBan || item.ban) return;

  const id = item.id;
  emits('change-ban', { id });
};

/**
 * Обрабатывает двойной клик по строке таблицы
 * @param item - производственное задание из строки таблицы
 */
const dbClick = (item: any): void => {
  if (item?.ban)
    return showMessage('', 'Невозможно получить информацию по архивному ПЗ');

  emits('unmount-dbclick', item);
};

/**
 * Выбирает или сбрасывает выбранную строку таблицы
 * @param item - производственное задание или null для сброса выбора
 */
const click = (item: any | null): void => {
  if (item?.ban)
    return showMessage('', 'Невозможно получить информацию по архивному ПЗ');

  if (item === null) {
    state.selectItem = null;
  } else {
    state.selectItem = state.selectItem?.id === item.id ? null : item;
  }
  emits('unmount-click', state.selectItem);
};

/**
 * Передает новое значение поиска в родительский компонент
 * @param value - строка поиска
 */
const handleSearch = (value: string): void => {
  click(null);
  emits('unmount-search', value);
};
</script>

<style scoped>
.task-table {
  height: calc(100vh - 385px);
}

.table-th {
  height: 66px;
}

.table-td {
  word-wrap: break-word;
  padding-block: 2px !important;
  height: 40px;
}

.select {
  width: auto;
  height: auto;
  margin: 0px;
  padding: 2px;
  font-size: 16px;
}

:deep(.date-picker-yui-kit__wrapper .small) {
  padding: 0;
  min-height: 24px;
  display: none;
}

.task-table__wrapper {
  display: flex;
  justify-content: center;
}

.task-table__skeleton {
  height: 20px;
  width: 100%;
}

.task-table__row_child {
  background: var(--background-secondary, rgba(90, 130, 180, 0.06));
}

.task-table__row_child td:first-child {
  padding-left: 16px !important;
}

.task-table__row_child:not(.task-table__row_dragging) {
  cursor: grab;
}

.task-table__row_dragging {
  opacity: 0.5;
}

.task-table__drag-handle {
  flex-shrink: 0;
  cursor: grab;
}

.task-table__number {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.task-table__chevron {
  cursor: pointer;
  transition: transform 0.3s ease;
  transform: rotate(-90deg);
}

.task-table__chevron_open {
  transform: rotate(0deg);
}

.task-table__chevron_hidden {
  cursor: default;
  opacity: 0;
}
</style>
