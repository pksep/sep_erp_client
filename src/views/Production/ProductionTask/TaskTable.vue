<template>
  <YTable
    ref="table"
    class="task-table"
    data-testid="TaskTable-Table"
    :class="{ 'production-queue-drag-enabled': !props.inModal }"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefresh"
    @unmount-paginate="!isPaginationSuspended && unmountPaginate($event)"
    @unmount-scroll="!isPaginationSuspended && $emit('unmount-scroll', $event)"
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

    <template #body-group>
      <tbody v-if="props.isLoading">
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
      </tbody>

      <Draggable
        v-else
        v-bind="productionQueueDragOptions"
        handle=".task-table__row_draggable"
        item-key="id"
        tag="tbody"
        :disabled="props.inModal"
        :group="productionQueueDragGroup"
        :model-value="props.productionTasks"
        :move="canMoveProductionTask"
        @change="handleProductionTaskOrderChange"
        @end="stopQueueDrag"
        @start="startQueueDrag"
        @unchoose="stopQueueDrag"
      >
        <template #item="{ element: item, index: rowIndex }">
          <YTableRow
            data-testid="TaskTable-Tbody-Tr"
            :class="{
              'td-row': true,
              'td-row-all': item.id === state.selectItem?.id,
              'task-table__row_draggable': !props.inModal && !item.ban,
              tooltip: true
            }"
            @click="click(item)"
            @dblclick="dbClick(item)"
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
      </Draggable>

      <tbody v-if="props.isPaginating && !props.isLoading">
        <YTableRow data-testid="TaskTable-Tbody-PaginationSkeletonRow">
          <YTableTd
            v-for="column in skeletonColumnsCount"
            :key="column"
            class="center"
            :data-testid="`TaskTable-Tbody-PaginationSkeletonCell${column}`"
          >
            <YSkeleton class="task-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </tbody>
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
import { computed, reactive, useTemplateRef } from 'vue';
import { Table } from '@pksep/yui';
import Draggable from 'vuedraggable';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import type { IProductionQueueDragGroup } from '@/components/ProductionTask/interface/production-queue-drag';
import type { IResourceQueueOrderChange } from '@/components/ProductionTask/interface/resource-production-queue';
import DueCalendar from '@/views/Production/ProductionTask/DueCalendar.vue';
import SelectStatus from '@/views/Production/ProductionTask/SelectStatus.vue';
import { ITaskTableEmit } from '@/components/ProductionTask/interface';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import { showMessage } from '@/utils';
import type {
  ITaskTableProps,
  ITaskTableMoveEvent
} from './interfaces/task-table';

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

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

// Сохраняем группу Sortable при изменениях состояния таблицы во время захвата.
const productionQueueDragGroup: IProductionQueueDragGroup = {
  name: 'production-task-list',
  pull: false,
  put: false
};

const {
  productionQueueDragOptions,
  isPaginationSuspended,
  startQueueDrag,
  stopQueueDrag
} = useProductionQueueDrag(
  () => tableRef.value?.scrollWrapperRef?.slotRef,
  () => !props.inModal && !props.isLoading
);

const state = reactive({
  selectItem: null,
  currentPage: 0,
  searchValue: props.searchValue || '',
  statusSelectVersions: {} as Record<number, number>
});

/** Не допускает архивные ПЗ и модальную таблицу выбора к перестановке. */
const canMoveProductionTask = (event: ITaskTableMoveEvent): boolean => {
  // Проверяем источник и цель по тем же признакам, что использовал HTML drag.
  return (
    !props.inModal &&
    !event.draggedContext.element.ban &&
    Boolean(event.relatedContext.element && !event.relatedContext.element.ban)
  );
};

/**
 * Передаёт прежнюю серверную команду после визуального переноса строки.
 * @param change - Исходная строка и её прежняя и выбранная позиции.
 */
const handleProductionTaskOrderChange = (
  change: IResourceQueueOrderChange<ProductionTaskListItemZodType>
): void => {
  // До ответа сервера сохраняем исходный список: команда меняет ПЗ местами.
  const source = change.moved.element;
  const target = props.productionTasks[change.moved.newIndex];

  if (
    props.inModal ||
    source.ban ||
    !target ||
    target.ban ||
    source.id === target.id
  )
    return;

  const request: ReorderProductionTasksDtoZodType = {
    sourceProductionTaskId: source.id,
    targetProductionTaskId: target.id,
    placement:
      change.moved.oldIndex < change.moved.newIndex ? 'after' : 'before'
  };

  // Страница ProductionTask по-прежнему сохраняет и перечитывает общий порядок.
  emits('reorder-production-tasks', request);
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

.task-table__row_draggable {
  cursor: grab;
  touch-action: none;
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
