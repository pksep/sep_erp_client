<template>
  <aside
    ref="panel"
    class="export-table"
    :data-testid="`${props.dataTestid}-Aside`"
  >
    <div class="export-table__block">
      <h4
        class="export-table__title"
        :data-testid="`${props.dataTestid}-Title`"
      >
        <slot name="title"> Выбор столбцов </slot>
      </h4>

      <p
        class="export-table__description"
        :data-testid="`${props.dataTestid}-Description`"
      >
        <span>*</span>
        <slot name="description">
          Укажите какие столбцы будут отображаться в таблице
        </slot>
      </p>
    </div>

    <div class="export-table__table-wrapper">
      <YTable
        ref="dragTable"
        class="export-table__table production-queue-drag-enabled"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRow :data-testid="`${props.dataTestid}-Thead-Row`">
            <YTableTh
              class="export-table__table-th export-table__table-th_checkbox"
              :data-testid="`${props.dataTestid}-Thead-Checkbox`"
            >
              <div
                class="export-table__wrapper"
                data-testid="TotalCheckbox-Wrapper"
              >
                <YCheckbox
                  v-model="state.totalChecked"
                  data-testid="Checkbox-AllItems"
                  size="small"
                  :disabled="state.columns.length === 0"
                  @change="handleCheckAll"
                />
              </div>
            </YTableTh>

            <YTableTh
              class="export-table__table-th export-table__table-th_draggable"
            />

            <YTableTh
              class="export-table__table-th export-table__table-th_name"
              :data-testid="`${props.dataTestid}-Thead-Name`"
            >
              {{ $tt('exportTable.headerName') }}
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #search>
          <YSearch
            v-model="state.searchString"
            :data-testid="`${props.dataTestid}-Search`"
            :placeholder="$tt('exportTable.searchPlaceholder')"
          />
        </template>
        <template #body-group>
          <draggableComponent
            v-bind="productionQueueDragOptions"
            class="table-yui-kit__body"
            group="positions"
            handle=".drag-handle_active"
            item-key="id"
            style="display: contents"
            tag="tbody"
            :data-testid="`${dataTestid}-Tbody`"
            :list="state.dragItems"
            :move="handleMove"
            @change="handleChangeOrder"
            @end="
              stopQueueDrag();
              handleEndOrder();
            "
            @start="
              handleStartOrder();
              startQueueDrag($event);
            "
            @unchoose="stopQueueDrag"
          >
            <template #item="{ element: item, index: pIdx }">
              <YTableRow :data-testid="`${props.dataTestid}-TbodyRow${pIdx}`">
                <YTableTd
                  class="export-table__group-td"
                  :colspan="3"
                  :data-testid="`${props.dataTestid}-Tbody-Group${pIdx}`"
                >
                  <div
                    class="export-table__group"
                    :data-testid="`${props.dataTestid}-Tbody-Group${pIdx}-Wrapper`"
                  >
                    <div
                      class="export-table__group-cell export-table__group-cell_draggable"
                      :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}`"
                      :style="{ gridRow: `1 / span ${item.columns.length}` }"
                    >
                      <div
                        class="export-table__wrapper"
                        :class="{
                          'drag-handle_active': !item.disabled,
                          'drag-handle_disabled': item.disabled
                        }"
                        :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}-Div`"
                      >
                        <YIcon
                          name="move"
                          :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}-Div-IconMove`"
                        />
                      </div>
                    </div>

                    <template
                      v-for="(position, positionIndex) in item.columns"
                      :key="getColumnKey(position)"
                    >
                      <div
                        class="export-table__group-cell export-table__group-cell_checkbox"
                        :class="{
                          'export-table__group-cell_row-separated':
                            +positionIndex > 0
                        }"
                        :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(position.label)}`"
                        @click="handleSelect(position.field)"
                      >
                        <div
                          class="export-table__wrapper"
                          data-testid="Checkbox-Wrapper"
                        >
                          <YCheckbox
                            data-testid="Checkbox-Element"
                            size="small"
                            :model-value="isColumnSelected(position.field)"
                            @click.stop
                            @update:model-value="
                              () => handleSelect(position.field)
                            "
                          />
                        </div>
                      </div>

                      <div
                        class="export-table__group-cell export-table__group-cell_name"
                        :class="{
                          'export-table__group-cell_row-separated':
                            +positionIndex > 0
                        }"
                        :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(position.label)}`"
                        @click="handleSelect(position.field)"
                      >
                        {{ formatDurationLabel(position.label) }}
                      </div>
                    </template>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </draggableComponent>
        </template>
      </YTable>
    </div>

    <div class="export-table__block">
      <div
        class="export-table__table-buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          class="export-table__table-button export-table__table-button_cancel"
          size="little"
          type="outline"
          :data-testid="`${props.dataTestid}-Buttons-Cancel`"
          @click="handleCancel"
        >
          {{ $tt('exportTable.buttons.cancel') }}
        </YButton>

        <slot name="active-button">
          <YButton
            class="export-table__table-button"
            size="little"
            :data-testid="`${props.dataTestid}-Buttons-Print`"
            :disabled="props.disabledAction"
            @click="emits('unmount-save', state.columns)"
          >
            <template #default> Сохранить </template>
          </YButton>
        </slot>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import { formatDurationLabel } from '@/utils/time';
import {
  useTemplateRef,
  nextTick,
  reactive,
  watch,
  ref,
  onMounted,
  onBeforeUnmount
} from 'vue';
import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import {
  attachColumnHeaderSelection,
  findColumnSelectionTable,
  type ColumnHeaderSelection,
  type ColumnHeaderChoice
} from '@/utils/table/attach-column-header-selection';
import {
  ITableSettingsEmits,
  ITableSettingsItems,
  ITableSettingsProps
} from '@/UI/Table/interface';
import draggableComponent from 'vuedraggable';
import { Table } from '@pksep/yui';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';

const props = withDefaults(defineProps<ITableSettingsProps<T, ExportData>>(), {
  dataTestid: 'TableSettings'
});

const emits = defineEmits<ITableSettingsEmits<T>>();
const panel = ref<HTMLElement | null>(null);
const dragTable = useTemplateRef<InstanceType<typeof Table>>('dragTable');

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => dragTable.value?.scrollWrapperRef?.slotRef,
    () => true
  );
let headerSelection: ColumnHeaderSelection | null = null;

type TableSettingsDragItem<T extends string | number> = {
  columns: ITableSettingsItems<T>[];
  id: string | number;
  disabled: boolean;
};

type TableSettingsMoveEvent<T extends string | number> = {
  draggedContext?: {
    element?: TableSettingsDragItem<T>;
    futureIndex?: number;
    index?: number;
  };
  relatedContext?: {
    index?: number;
  };
};

type TableSettingsState<T extends string | number> = {
  checkColumns: Set<T>;
  columns: ITableSettingsItems<T>[];
  dragItems: TableSettingsDragItem<T>[];
  oldColumns: ITableSettingsItems<T>[];
  rollbackColumns: ITableSettingsItems<T>[];
  searchString: string;
  totalChecked: boolean;
};

const state = reactive({
  checkColumns: props.checkColumns ?? new Set<T>(),
  columns: [],
  dragItems: [],
  oldColumns: [],
  rollbackColumns: [],
  searchString: '',
  totalChecked: false
}) as TableSettingsState<T>;

/**
 * Выбирает или снимает выбор со всех доступных колонок.
 * @param isSelected - Состояние общего чекбокса.
 */
const handleCheckAll = (isSelected: boolean | null): void => {
  // null приходит из indeterminate-состояния и не должен менять выбор.
  if (isSelected === null) return;

  // Работаем с Set<T>, а не с unwrap-типом reactive.
  const checkColumns = state.checkColumns;

  if (isSelected) {
    // При выборе добавляем все поля текущего списка.
    state.columns.forEach(item => {
      // field опциональный, поэтому пустые значения не добавляются в Set<T>.
      if (item.field !== undefined) checkColumns.add(item.field);
    });
  } else {
    // При снятии выбора очищаем весь набор.
    checkColumns.clear();
  }

  // Синхронизируем выбранные колонки с родителем.
  emits('unmount-select', state.checkColumns);

  // Пересчитываем состояние общего чекбокса.
  setTotalCheck();
  headerSelection?.refresh();
};

/**
 * Переключает выбор одной колонки.
 * @param id - Идентификатор колонки.
 */
const handleSelect = (id?: T): void => {
  // Колонки без field нельзя сохранить в Set<T>.
  if (id === undefined) return;

  // Работаем с Set<T>, а не с unwrap-типом reactive.
  const checkColumns = state.checkColumns;

  if (checkColumns.has(id)) {
    // Если колонка уже выбрана, удаляем ее из набора.
    checkColumns.delete(id);
  } else {
    // Если колонки еще нет в наборе, добавляем ее.
    checkColumns.add(id);
  }

  // После изменения набора обновляем общий чекбокс.
  setTotalCheck();

  // Сообщаем родителю об актуальном выборе.
  emits('unmount-select', state.checkColumns);
  headerSelection?.refresh();
};

/** Сопоставляет настройки отображения с теми же заголовками текущей таблицы. */
const getHeaderChoices = (): ColumnHeaderChoice[] => {
  return (props.columns ?? [])
    .filter(column => column.field !== undefined)
    .map(column => ({
      field: String(column.field),
      label: column.label
    }));
};

onMounted(async (): Promise<void> => {
  await nextTick();

  if (!panel.value) return;

  const table = findColumnSelectionTable(panel.value, getHeaderChoices());

  if (!table) return;

  headerSelection = attachColumnHeaderSelection({
    root: table,
    getColumns: getHeaderChoices,
    getSelected: () => new Set(Array.from(state.checkColumns, String)),
    onToggle: (field: string): void => {
      const column = props.columns?.find(item => String(item.field) === field);

      if (column?.field !== undefined) handleSelect(column.field);
    }
  });
});

onBeforeUnmount((): void => {
  headerSelection?.dispose();
});

/**
 * Проверяет, выбрана ли колонка.
 * @param id - Идентификатор колонки.
 * @returns true, если колонка выбрана.
 */
const isColumnSelected = (id?: T): boolean => {
  // Колонки без field не могут быть выбраны.
  if (id === undefined) return false;

  // Проверка идет по типизированному Set<T>.
  return state.checkColumns.has(id);
};

/**
 * Обновляет состояние общего чекбокса.
 */
const setTotalCheck = (): void => {
  // Переводим Set в массив, чтобы сравнить количество выбранных колонок.
  const checkedColumns = Array.from(state.checkColumns);

  // Общий чекбокс включен только когда выбраны все видимые колонки.
  state.totalChecked =
    checkedColumns.length === state.columns.length && checkedColumns.length > 0;
};

/**
 * Создает независимую копию колонок без ссылок на исходный массив.
 * @param cols - Список колонок таблицы.
 * @returns Скопированный список колонок.
 */
const cloneColumns = (
  cols: ITableSettingsItems<T>[] = []
): ITableSettingsItems<T>[] => {
  // JSON-копия достаточна для простых настроек колонок.
  return JSON.parse(JSON.stringify(cols));
};

/**
 * Возвращает стабильный ключ строки для vuedraggable.
 * @param column - Колонка таблицы.
 * @returns Ключ строки, который не меняется при пересчете position.
 */
const getColumnKey = (column: ITableSettingsItems<T>): string | number => {
  // field стабильнее position, потому position меняется во время drag.
  if (column.field !== undefined) return column.field;

  // label используется как fallback для колонок без field.
  return column.label;
};

/**
 * Сортирует колонки по полю position.
 * @param cols - Список колонок.
 * @returns Новый массив в порядке position.
 */
const sortColumnsByPosition = (
  cols: ITableSettingsItems<T>[]
): ITableSettingsItems<T>[] => {
  // Сортируем копию, чтобы не менять переданный массив.
  return [...cols].sort((firstColumn, secondColumn) => {
    // position является источником порядка.
    return firstColumn.position - secondColumn.position;
  });
};

/**
 * Проставляет position в соответствии с индексом массива.
 * @param cols - Колонки в новом логическом порядке.
 * @returns Колонки с обновленным position.
 */
const normalizeColumnsPosition = (
  cols: ITableSettingsItems<T>[]
): ITableSettingsItems<T>[] => {
  // Каждой колонке назначается position, равный ее индексу.
  return cols.map((column, index) => ({
    ...column,
    position: index
  }));
};

/**
 * Создает группы для drag: обычная строка или блок строк по rowspan.
 * @param cols - Колонки в порядке отображения.
 * @returns Список групп для vuedraggable.
 */
const createDragItems = (
  cols: ITableSettingsItems<T>[]
): TableSettingsDragItem<T>[] => {
  // Группы собираются в том же порядке, что и колонки.
  const items: TableSettingsDragItem<T>[] = [];

  for (let index = 0; index < cols.length; index += 1) {
    // Первая колонка группы определяет ее размер и ключ.
    const column = cols[index];

    // rowspan больше единицы означает, что следующие строки связаны с первой.
    const blockLength =
      column.rowspan && column.rowspan > 1 ? column.rowspan : 1;

    // Не выходим за границы массива, даже если входной rowspan некорректен.
    const columns = cols.slice(index, index + blockLength);

    // vuedraggable будет переставлять этот блок как один элемент.
    items.push({
      columns,
      id: getColumnKey(column),
      disabled: columns.some(column => column.disabled)
    });

    // Пропускаем строки, которые уже попали в текущий блок.
    index += columns.length - 1;
  }

  return items;
};

/**
 * Проверяет, что disabled-группы остались на прежних позициях.
 * @param items - Новый порядок draggable-групп.
 * @returns true, если фиксированные группы не сдвинулись.
 */
const isDisabledDragOrderValid = (
  items: TableSettingsDragItem<T>[]
): boolean => {
  // Сравниваем с последним подтвержденным порядком, сохраненным до drag/drop.
  const previousItems = createDragItems(
    state.rollbackColumns.length ? state.rollbackColumns : state.oldColumns
  );

  return previousItems.every((previousItem, index) => {
    if (!previousItem.disabled) return true;

    // disabled-группа не должна менять индекс даже при переносе других групп.
    return items[index]?.id === previousItem.id;
  });
};

/**
 * Откатывает порядок после завершения текущего DOM-обновления vuedraggable.
 */
const rollbackInvalidOrder = (): void => {
  // Во время drag/drop главным источником отката является start-снимок.
  const columns = state.rollbackColumns.length
    ? state.rollbackColumns
    : state.oldColumns;

  // nextTick нужен, чтобы откат не был перезаписан поздней мутацией Sortable.
  void nextTick(() => {
    applyColumnsOrder(columns);
  });
};

/**
 * Запрещает drag/drop, если он сдвигает disabled-группы.
 * @param event - Событие проверки перемещения от vuedraggable.
 * @returns true, если перемещение можно выполнить.
 */
const handleMove = (event: TableSettingsMoveEvent<T>): boolean => {
  const draggedItem = event.draggedContext?.element;

  // disabled-группу нельзя перетаскивать за ручку и программно через Sortable.
  if (!draggedItem || draggedItem.disabled) return false;

  // Индексы нужны, чтобы проверить предполагаемый порядок до drop.
  const currentIndex = event.draggedContext?.index;
  const futureIndex =
    event.draggedContext?.futureIndex ?? event.relatedContext?.index;

  // Если Sortable не дал индексы, финальная проверка сработает в change.
  if (currentIndex === undefined || futureIndex === undefined) return true;

  // Копия нужна, чтобы не мутировать state во время проверки move.
  const nextItems = [...state.dragItems];
  const [movedItem] = nextItems.splice(currentIndex, 1);

  // Если переносимый элемент не найден, запрещаем некорректный drag.
  if (!movedItem) return false;

  // Вставляем переносимую группу на предполагаемую позицию.
  nextItems.splice(futureIndex, 0, movedItem);

  // Запрещаем перенос перед/за фиксированные disabled-группы.
  return isDisabledDragOrderValid(nextItems);
};

/**
 * Сохраняет порядок на начало drag/drop.
 */
const handleStartOrder = (): void => {
  // Этот снимок используется для отката, если элемент положили за disabled-блок.
  state.rollbackColumns = cloneColumns(state.columns);
};

/**
 * Применяет новый порядок колонок к state и oldColumns.
 * @param cols - Колонки в новом логическом порядке.
 */
const applyColumnsOrder = (cols: ITableSettingsItems<T>[]): void => {
  // Сначала нормализуем position по индексу.
  const normalizedColumns = normalizeColumnsPosition(cols);

  // Затем обновляем отображаемый список.
  state.columns = normalizedColumns;

  // vuedraggable получает уже сгруппированный список для цельного переноса.
  state.dragItems = createDragItems(normalizedColumns);

  // Снимок нужен для корректного следующего change/move.
  state.oldColumns = cloneColumns(normalizedColumns);

  // Общий чекбокс зависит от текущего количества отображаемых колонок.
  setTotalCheck();
};

/**
 * Инициализирует колонки в порядке position.
 * @param cols - Колонки из props.
 */
const initColumns = (cols: ITableSettingsItems<T>[] = []): void => {
  // Всегда показываем колонки согласно их position.
  const sortedColumns = sortColumnsByPosition(cloneColumns(cols));

  // Записываем порядок в state и снимок oldColumns.
  applyColumnsOrder(sortedColumns);
};

/**
 * Сохраняет порядок после drag/drop.
 */
const handleChangeOrder = (): void => {
  const dragItems = state.dragItems;

  if (!isDisabledDragOrderValid(dragItems)) {
    // Если Sortable успел изменить порядок, возвращаем последний валидный снимок.
    rollbackInvalidOrder();
    return;
  }

  // vuedraggable уже переставил группы в state.dragItems.
  const columns = dragItems.flatMap(item => item.columns);

  // Разворачиваем группы, нормализуем position и пересобираем группы.
  applyColumnsOrder(columns);
};

/**
 * Проверяет порядок после завершения drag/drop и откатывает недопустимый drop.
 */
const handleEndOrder = (): void => {
  const dragItems = state.dragItems;

  if (isDisabledDragOrderValid(dragItems)) return;

  // end страхует случаи, когда Sortable не отдал корректный futureIndex в move.
  rollbackInvalidOrder();
};

/**
 * Сбрасывает локальный выбор и сообщает родителю об отмене.
 */
const handleCancel = (): void => {
  // Очищаем выбранные колонки в локальном состоянии.
  state.checkColumns.clear();

  // Родитель закрывает/откатывает настройки.
  emits('unmount-cancel');
};

watch(
  () => props.checkColumns,
  checkColumns => {
    // Родитель может заменить Set при смене типа таблицы или открытии настроек.
    state.checkColumns = checkColumns ?? new Set<T>();
    headerSelection?.refresh();

    // Общий чекбокс должен соответствовать новому внешнему выбору.
    setTotalCheck();
  },
  { immediate: true }
);

watch(
  () => state.searchString,
  searchString => {
    // Сохраняем прежнее поведение: поиск сбрасывает выбранные колонки.
    state.checkColumns.clear();

    if (searchString === '') {
      // Пустая строка поиска возвращает полный список.
      initColumns(props.columns);
      return;
    }

    // Фильтруем исходные колонки без мутации props.
    const filteredColumns = (props.columns ?? []).filter(column =>
      searchString
        .toLowerCase()
        .split(' ')
        .every(searchWord => {
          // Каждое слово из строки поиска должно входить в название.
          return column.label.toLowerCase().includes(searchWord);
        })
    );

    // Отфильтрованные колонки тоже держим в порядке position.
    applyColumnsOrder(sortColumnsByPosition(cloneColumns(filteredColumns)));
  }
);

watch(
  () => props.columns,
  newVal => {
    // Любое изменение props пересобирает локальный порядок и группы.
    initColumns(newVal);
  },
  { immediate: true }
);
</script>

<style scoped>
aside.export-table {
  display: flex;
  flex-direction: column;
  padding: 15px 6px 15px 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--surface-overlay);
  gap: 10px;
  border-radius: 10px;
}

.export-table__block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 9px;
}

.export-table__block:last-child {
  flex-grow: 1;
  justify-content: flex-end;
}

h4.export-table__title,
p.export-table__description {
  margin: 0;
}

h4.export-table__title {
  font-size: 20px;
}

p.export-table__description {
  font-size: 14px;
  & span {
    --red1: var(--status-errorDark);
    color: var(--red1);
  }
}

.export-table__table-buttons {
  width: 100%;
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--surface-overlay);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - var(--export-table-offset, 360px));
  & .export-table__table {
    max-height: calc(100vh - var(--export-table-offset, 350px));
  }
}

.export-table__table {
  --th-vertical-padding: 25px;
  --th-horizontal-padding: 8px;
  & td,
  th {
    --td-vertical-padding: 11px;
  }
  & td {
    line-height: 100%;
  }
  & th.export-table__table-th_checkbox {
    width: 32px;
  }

  & th.export-table__table-th_draggable {
    width: 32px;
  }
  & th.export-table__table-th_name {
    width: 210px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--surface-overlay);
  }
}

:deep(td.export-table__group-td) {
  --td-vertical-padding: 0px;
  --td-horizontal-padding: 0px;
  padding: 0;
}

.export-table__group {
  display: grid;
  grid-auto-rows: minmax(40px, auto);
  grid-template-columns: 32px 32px minmax(0, 1fr);
  width: 100%;
}

.export-table__group-cell {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  min-height: 40px;
  padding: 11px 8px;
  line-height: 100%;
}

.export-table__group-cell_row-separated {
  border-top: 0.5px solid var(--border-table, #e8e8e8);
}

.export-table__group-cell_checkbox {
  grid-column: 1;
  cursor: pointer;
  justify-content: center;
}

.export-table__group-cell_draggable {
  color: var(--text-light-color);
  grid-column: 2;
  justify-content: center;
  box-shadow:
    inset 0.5px 0 0 var(--border-table, #e8e8e8),
    inset -0.5px 0 0 var(--border-table, #e8e8e8);
}

.export-table__group-cell_checkbox,
.export-table__group-cell_name {
  cursor: pointer;
}

.export-table__group-cell_checkbox,
.export-table__group-cell_draggable {
  justify-content: center;
}

.export-table__group-cell_name {
  grid-column: 3;
  min-width: 0;
  overflow-wrap: anywhere;
}

button.export-table__table-button {
  gap: 10px;
}

.export-table__wrapper {
  display: flex;
  justify-content: center;
}

.drag-handle_disabled {
  opacity: 0.6;
}
</style>
