<template>
  <YTable
    class="task-table"
    data-testid="TaskTable-Table"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefresh"
    @unmount-paginate="unmountPaginate"
    @unmount-scroll="$emit('unmount-scroll', $event)"
  >
    <template #colspan>
      <col v-if="props.inModal" style="width: 50px" />
      <col v-if="props.inModal" style="width: 60px" />
      <col style="width: 90px" />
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
        <YTableTh
          v-if="props.inModal"
          data-testid="TaskTable-Th-Checkbox"
          data-tour-id="TaskTable-Column-Stolbec1-1"
        />

        <YTableTh
          v-if="props.inModal"
          data-testid="TaskTable-Th-Number"
          data-tour-id="TaskTable-Column-Element-2"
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
          v-for="(item, rowIndex) of props.productionTasks"
          :key="item.id"
          data-testid="TaskTable-Tbody-Tr"
          :class="{
            'td-row': true,
            'td-row-all': item.id === state.selectItem?.id,
            'task-table__row_dragging':
              item.id === state.draggedProductionTaskId,
            'task-table__row_draggable': !props.inModal && !item.ban,
            tooltip: true
          }"
          :draggable="!props.inModal && !item.ban"
          @click="click(item)"
          @dblclick="dbClick(item)"
          @dragend="resetProductionTaskDrag"
          @dragover.prevent="handleProductionTaskDragOver(item, $event)"
          @dragstart="handleProductionTaskDragStart(item)"
          @drop.prevent="handleProductionTaskDrop(item)"
        >
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
            @click.stop
          >
            <div class="task-table__wrapper">
              <YCheckbox
                size="small"
                :model-value="state.selectItem?.id === item.id"
                @update:model-value="() => click(item)"
              />
            </div>
          </YTableTd>
          <YTableTd
            v-if="props.inModal"
            class="center"
            data-testid="TaskTable-Td-Number"
          >
            {{ rowIndex + 1 }}
          </YTableTd>
          <YTableTd class="center" data-testid="TaskTable-Td-NumberPZ">
            <div class="task-table__number">
              <YIcon
                v-if="!props.inModal && !item.ban"
                class="task-table__drag-handle"
                color="var(--text-light-color)"
                name="move"
              />
              <ProductionTaskNumber :production-task-id="item.id" />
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
  ReorderProductionTasksDtoZodType,
  StatusProductionTaskEnum,
  StockOrderType
} from '@pksep/zod-shared';
import { computed, reactive } from 'vue';
import DueCalendar from '@/views/Production/ProductionTask/DueCalendar.vue';
import SelectStatus from '@/views/Production/ProductionTask/SelectStatus.vue';
import { ITaskTableEmit } from '@/components/ProductionTask/interface';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import { showMessage } from '@/utils';
import { ITaskTableProps } from './interfaces/task-table';

const SKELETON_ROWS_COUNT = 25;

const props = withDefaults(defineProps<ITaskTableProps>(), {
  showStatus: true,
  status: StatusProductionTaskEnum.active,
  inModal: false,
  isSearch: false,
  productionTaskCount: 0,
  productionTasks: () => [],
  isLoading: false,
  isPaginating: false,
  isErrorFetch: false
});
const emits = defineEmits<ITaskTableEmit>();

const state = reactive({
  selectItem: null,
  currentPage: 0,
  searchValue: props.searchValue || '',
  draggedProductionTaskId: null as number | null,
  statusSelectVersions: {} as Record<number, number>
});

/**
 * Начинает перенос любого ПЗ в общей производственной очереди.
 * @param item - переносимое ПЗ
 */
const handleProductionTaskDragStart = (
  item: ProductionTaskListItemZodType
): void => {
  // Архивные строки и таблицы выбора не участвуют в глобальной очереди drag-and-drop.
  if (props.inModal || item.ban) return;

  state.draggedProductionTaskId = item.id;
};

/**
 * Разрешает drop над любым другим ПЗ.
 * @param item - строка под курсором
 * @param event - нативное drag-событие
 */
const handleProductionTaskDragOver = (
  item: ProductionTaskListItemZodType,
  event: DragEvent
): void => {
  const isAllowed =
    Boolean(state.draggedProductionTaskId) &&
    !item.ban &&
    item.id !== state.draggedProductionTaskId;

  // dropEffect визуально сообщает о запрете переноса на архивную либо исходную строку.
  if (event.dataTransfer)
    event.dataTransfer.dropEffect = isAllowed ? 'move' : 'none';
};

/**
 * Передаёт глобальную перестановку одной парой source/target.
 * @param target - ПЗ, относительно которого размещается переносимая строка
 */
const handleProductionTaskDrop = (
  target: ProductionTaskListItemZodType
): void => {
  const draggedProductionTaskId = state.draggedProductionTaskId;

  if (
    !draggedProductionTaskId ||
    target.ban ||
    target.id === draggedProductionTaskId
  ) {
    resetProductionTaskDrag();
    return;
  }

  const oldIndex = props.productionTasks.findIndex(
    item => item.id === draggedProductionTaskId
  );
  const newIndex = props.productionTasks.findIndex(
    item => item.id === target.id
  );

  if (oldIndex < 0 || newIndex < 0) {
    resetProductionTaskDrag();
    return;
  }

  const change: ReorderProductionTasksDtoZodType = {
    sourceProductionTaskId: draggedProductionTaskId,
    targetProductionTaskId: target.id,
    placement: oldIndex < newIndex ? 'after' : 'before'
  };

  emits('reorder-production-tasks', change);
  resetProductionTaskDrag();
};

/** Очищает временное состояние drag-and-drop. */
const resetProductionTaskDrag = (): void => {
  state.draggedProductionTaskId = null;
};

/**
 * Передает запрос повторной загрузки владельцу данных таблицы.
 */
const unmountRefresh = (): void => {
  // Родитель или composable повторяет запрос с текущими параметрами.
  emits('unmount-refresh');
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

.task-table__search {
  width: 100%;
}

.task-table :deep(.simple-table-yui-kit__search-row) {
  --th-horizontal-padding: 0;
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

.task-table__row_dragging {
  opacity: 0.5;
}

.task-table__row_draggable {
  cursor: grab;
}

.task-table__drag-handle {
  cursor: grab;
  width: 16px;
  min-width: 16px;
}

.task-table__number {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.task-table__number > span {
  min-width: 0;
  text-align: left;
  white-space: nowrap;
}
</style>
