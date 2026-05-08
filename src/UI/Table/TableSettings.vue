<template>
  <aside class="export-table" :data-testid="`${props.dataTestid}-Aside`">
    <h4 class="export-table__title" :data-testid="`${props.dataTestid}-Title`">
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
    <div class="export-table__table-wrapper">
      <YTable
        class="export-table__table"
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
            class="table-yui-kit__body"
            group="positions"
            handle=".drag-handle_active"
            style="display: contents"
            tag="tbody"
            :data-testid="`${dataTestid}-Tbody`"
            :item-key="getColumnKey"
            :list="state.columns"
            :move="handleMoveOrder"
            @change="handleChangeOrder"
            @end="handleEndOrder"
            @start="handleStartOrder"
          >
            <template #item="{ element: position, index: pIdx }">
              <YTableRow
                :class="{
                  'export-table__row_drop-before': isDropIndicatorBefore(pIdx),
                  'export-table__row_drop-after': isDropIndicatorAfter(pIdx)
                }"
                :data-testid="`${props.dataTestid}-TbodyRow${pIdx}`"
                @click="handleSelect(position.field)"
              >
                <YTableTd
                  class="center"
                  :data-testid="`${props.dataTestid}-Tbody-Checkbox${toPascalCase(position.label)}`"
                >
                  <div
                    class="export-table__wrapper"
                    data-testid="Checkbox-Wrapper"
                  >
                    <YCheckbox
                      data-testid="Checkbox-Element"
                      size="small"
                      :model-value="state.checkColumns.has(position.field)"
                      @click.stop
                      @update:model-value="() => handleSelect(position.field)"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  v-if="!position.idx"
                  :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}`"
                  :rowspan="position?.rowspan || 1"
                >
                  <div
                    class="export-table__wrapper drag-handle_active"
                    :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}-Div`"
                  >
                    <YIcon
                      name="move"
                      :data-testid="`${dataTestid}-Tbody-TdDrag${pIdx}-Div-IconMove`"
                    />
                  </div>
                </YTableTd>

                <YTableTd
                  :data-testid="`${props.dataTestid}-Tbody-Name${toPascalCase(position.label)}`"
                >
                  {{
                    props.translationPrefix
                      ? $tt(`${props.translationPrefix}.${position.field}`)
                      : position.label
                  }}
                </YTableTd>
              </YTableRow>
            </template>
          </draggableComponent>
        </template>
      </YTable>
    </div>
    <div
      class="export-table__table-buttons"
      :data-testid="`${props.dataTestid}-Buttons`"
    >
      <YButton
        class="export-table__table-button export-table__table-button_cancel"
        size="medium"
        type="outline"
        :data-testid="`${props.dataTestid}-Buttons-Cancel`"
        @click="handleCancel"
      >
        {{ $tt('exportTable.buttons.cancel') }}
      </YButton>

      <slot name="active-button">
        <YButton
          class="export-table__table-button"
          size="medium"
          :data-testid="`${props.dataTestid}-Buttons-Print`"
        >
          <template #left-icon>
            <YIcon height="16" name="printer" width="16" />
          </template>

          <template #default> Сохранить </template>
        </YButton>
      </slot>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import { reactive, watch, onMounted } from 'vue';
import { $tt } from '@/utils/translate';
import { toPascalCase } from '@/utils';
import {
  ITableSettingsEmits,
  ITableSettingsItems,
  ITableSettingsProps
} from '@/UI/Table/interface';
import draggableComponent from 'vuedraggable';

const props = withDefaults(defineProps<ITableSettingsProps<T, ExportData>>(), {
  dataTestid: 'TableSettings'
});

const emits = defineEmits<ITableSettingsEmits>();

const state = reactive<{
  checkColumns: Set<number | string>;
  columns: ITableSettingsItems<T>[];
  dropIndicatorIndex: number | null;
  isDropIndicatorAfterLast: boolean;
  oldColumns: ITableSettingsItems<T>[];
  searchString: string;
  totalChecked: boolean;
}>({
  checkColumns: props.checkColumns ?? new Set(),
  columns: [],
  dropIndicatorIndex: null,
  isDropIndicatorAfterLast: false,
  oldColumns: [],
  searchString: '',
  totalChecked: false
});

let dragBlockState: {
  blockLength: number;
  sourceIndex: number;
  lastColumns: ITableSettingsItems<T>[] | null;
  startColumns: ITableSettingsItems<T>[];
} | null = null;

const unmountSelect = (): void => {
  emits('unmount-select', state.checkColumns);
};

const handleCheckAll = (isSelected: boolean | null): void => {
  if (isSelected === null) return;
  if (isSelected) {
    state.columns.forEach(item => state.checkColumns.add(item.field));
  } else state.checkColumns.clear();
  unmountSelect();
  setTotalCheck();
};

const handleSelect = (id: string | number): void => {
  if (state.checkColumns.has(id)) {
    state.checkColumns.delete(id);
  } else {
    state.checkColumns.add(id);
  }
  setTotalCheck();
  unmountSelect();
};

const setTotalCheck = (): void => {
  const chekectColumns = Array.from(state.checkColumns);

  state.totalChecked =
    chekectColumns.length === state.columns.length && chekectColumns.length > 0;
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
 * Записывает локальный список колонок с корректным типом reactive.
 * @param cols - Новый список колонок.
 */
const setStateColumns = (cols: ITableSettingsItems<T>[]): void => {
  // Приведение компенсирует Vue UnwrapRef для generic-поля field.
  state.columns = cols as typeof state.columns;
};

/**
 * Читает локальный список колонок в исходном generic-типе.
 * @returns Текущие колонки в порядке отображения.
 */
const getStateColumns = (): ITableSettingsItems<T>[] => {
  // Runtime-структура не меняется, приводится только тип TypeScript.
  return state.columns as unknown as ITableSettingsItems<T>[];
};

/**
 * Сохраняет снимок текущего порядка для следующего drag.
 * @param cols - Колонки в текущем порядке.
 */
const setOldColumns = (cols: ITableSettingsItems<T>[]): void => {
  // Снимок должен быть независимым от текущих мутаций state.columns.
  state.oldColumns = cloneColumns(cols) as typeof state.oldColumns;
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
 * Применяет новый порядок колонок к state и oldColumns.
 * @param cols - Колонки в новом логическом порядке.
 */
const applyColumnsOrder = (cols: ITableSettingsItems<T>[]): void => {
  // Сначала нормализуем position по индексу.
  const normalizedColumns = normalizeColumnsPosition(cols);

  // Затем обновляем отображаемый список.
  setStateColumns(normalizedColumns);

  // Снимок нужен для корректного следующего change/move.
  setOldColumns(normalizedColumns);
};

/**
 * Проверяет, является ли колонка родителем блока rowspan.
 * @param column - Колонка таблицы.
 * @returns true, если колонка должна переноситься вместе со связанными строками.
 */
const isRowspanColumn = (column?: ITableSettingsItems<T>): boolean => {
  // Групповой drag нужен только для rowspan больше единицы.
  return Boolean(column?.rowspan && column.rowspan > 1);
};

/**
 * Ограничивает число заданным диапазоном.
 * @param value - Проверяемое число.
 * @param min - Нижняя граница.
 * @param max - Верхняя граница.
 * @returns Число внутри диапазона.
 */
const clamp = (value: number, min: number, max: number): number => {
  // Не даем значению уйти ниже допустимой границы.
  if (value < min) return min;

  // Не даем значению выйти за верхнюю границу.
  if (value > max) return max;

  return value;
};

/**
 * Очищает позицию линии вставки.
 */
const clearDropIndicator = (): void => {
  // Убираем индекс строки, перед которой рисовалась линия.
  state.dropIndicatorIndex = null;

  // Убираем линию после последней строки.
  state.isDropIndicatorAfterLast = false;
};

/**
 * Проверяет, нужно ли показать линию перед строкой.
 * @param index - Индекс строки в текущем списке.
 * @returns true, если перед строкой нужно показать линию вставки.
 */
const isDropIndicatorBefore = (index: number): boolean => {
  // Линия перед строкой показывается только для активного индекса.
  return state.dropIndicatorIndex === index && !state.isDropIndicatorAfterLast;
};

/**
 * Проверяет, нужно ли показать линию после последней строки.
 * @param index - Индекс строки в текущем списке.
 * @returns true, если после строки нужно показать линию вставки.
 */
const isDropIndicatorAfter = (index: number): boolean => {
  // Линию после строки показываем только на последней строке таблицы.
  return (
    state.isDropIndicatorAfterLast && index === getStateColumns().length - 1
  );
};

/**
 * Возвращает индекс строки, около которой нужно показать линию вставки.
 * @param sourceIndex - Индекс родительской строки переносимого блока.
 * @param targetIndex - Индекс вставки в массиве без переносимого блока.
 * @param blockLength - Количество строк в переносимом блоке.
 * @returns Индекс строки в текущем видимом списке.
 */
const getDropIndicatorIndex = (
  sourceIndex: number,
  targetIndex: number,
  blockLength: number
): number => {
  // При вставке выше блока индекс совпадает с видимым индексом.
  if (targetIndex <= sourceIndex) return targetIndex;

  // При вставке ниже блока компенсируем строки самого переносимого блока.
  return targetIndex + blockLength;
};

/**
 * Обновляет линию вставки для группового переноса.
 * @param sourceIndex - Индекс родительской строки переносимого блока.
 * @param targetIndex - Индекс вставки в массиве без переносимого блока.
 * @param blockLength - Количество строк в переносимом блоке.
 */
const setDropIndicator = (
  sourceIndex: number,
  targetIndex: number,
  blockLength: number
): void => {
  // Получаем индекс линии в текущем DOM-списке.
  const indicatorIndex = getDropIndicatorIndex(
    sourceIndex,
    targetIndex,
    blockLength
  );

  // Если блок будет вставлен после всех строк, рисуем линию после последней строки.
  if (indicatorIndex >= getStateColumns().length) {
    state.dropIndicatorIndex = getStateColumns().length - 1;
    state.isDropIndicatorAfterLast = true;

    return;
  }

  // В остальных случаях рисуем линию перед строкой с рассчитанным индексом.
  state.dropIndicatorIndex = clamp(indicatorIndex, 0, getStateColumns().length);
  state.isDropIndicatorAfterLast = false;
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
 * Фильтрует список колонок по строке поиска.
 * @param key - Строка поиска.
 */
const handleSearch = (key: string): void => {
  // Сохраняем прежнее поведение: поиск сбрасывает выбранные колонки.
  state.checkColumns.clear();

  if (key !== '') {
    // Фильтруем исходные колонки без мутации props.
    const filteredColumns = (props.columns ?? []).filter(col =>
      key
        .toLowerCase()
        .split(' ')
        .every(val => {
          // Для поиска используем перевод, если он настроен.
          const field = props.translationPrefix
            ? $tt(`${props.translationPrefix}.${col.field}`)
            : col.label;

          // Каждое слово из строки поиска должно входить в название.
          return field.toLowerCase().includes(val);
        })
    );

    // Отфильтрованные колонки тоже держим в порядке position.
    applyColumnsOrder(sortColumnsByPosition(cloneColumns(filteredColumns)));

    return;
  }

  // Пустая строка поиска возвращает полный список.
  initColumns(props.columns);
};

/**
 * Возвращает новый порядок после переноса блока.
 * @param sourceIndex - Текущий индекс блока.
 * @param targetIndex - Индекс вставки блока.
 * @param blockLength - Количество строк в блоке.
 * @returns Новый порядок колонок.
 */
const getColumnsAfterBlockMove = (
  columnsSource: ITableSettingsItems<T>[],
  sourceIndex: number,
  targetIndex: number,
  blockLength: number
): ITableSettingsItems<T>[] => {
  // Работаем со снимком порядка на старте drag, чтобы move не мутировал state.
  const columns = cloneColumns(columnsSource);

  // Удаляем из массива весь блок.
  const movedColumns = columns.splice(sourceIndex, blockLength);

  // После удаления блока последний индекс вставки равен длине массива.
  const safeTargetIndex = clamp(targetIndex, 0, columns.length);

  // Вставляем блок целиком в новое место.
  columns.splice(safeTargetIndex, 0, ...movedColumns);

  return columns;
};

/**
 * Возвращает индекс вставки блока по индексу, который предлагает Sortable.
 * @param currentIndex - Текущий индекс блока.
 * @param futureIndex - Будущий индекс одиночной строки по версии Sortable.
 * @param blockLength - Количество строк в блоке.
 * @returns Индекс вставки для всего блока.
 */
const getBlockTargetIndex = (
  currentIndex: number,
  futureIndex: number,
  blockLength: number
): number => {
  // При движении вниз учитываем, что из массива удалится весь блок.
  if (futureIndex > currentIndex) return futureIndex - blockLength + 1;

  // При движении вверх индекс можно использовать напрямую.
  return futureIndex;
};

/**
 * Запоминает блок rowspan перед началом drag.
 * @param val - Событие Sortable start.
 */
const handleStartOrder = (val: { oldIndex?: number }): void => {
  // Новый drag всегда начинается без старой линии вставки.
  clearDropIndicator();

  // Находим колонку, которую начали переносить.
  const element = getStateColumns()[val.oldIndex ?? -1];

  if (!isRowspanColumn(element) || val.oldIndex === undefined) {
    // Для обычных строк используется стандартный drag одной строки.
    dragBlockState = null;

    return;
  }

  // Запоминаем состояние группового переноса.
  dragBlockState = {
    blockLength: element.rowspan ?? 1,
    sourceIndex: val.oldIndex,
    lastColumns: null,
    startColumns: cloneColumns(getStateColumns())
  };
};

const handleChangeOrder = (val: {
  moved: {
    oldIndex: number;
    newIndex: number;
    element: ITableSettingsItems<T>;
  };
}): void | boolean => {
  // Если Sortable не сообщил moved, сохранять нечего.
  if (!val.moved) return;

  if (isRowspanColumn(val.moved.element)) {
    // После сохранения порядка линия вставки больше не нужна.
    clearDropIndicator();

    // Для rowspan не доверяем одиночному moved от Sortable.
    if (dragBlockState?.lastColumns) {
      // Если change пришел до end, применяем рассчитанный групповой порядок.
      applyColumnsOrder(dragBlockState.lastColumns);
    }

    return;
  }

  // Для обычной строки vuedraggable уже изменил state.columns, нужно обновить position.
  applyColumnsOrder(getStateColumns());
};

/**
 * Завершает drag и очищает визуальное состояние.
 */
const handleEndOrder = (): void => {
  if (dragBlockState) {
    // Применяем последний групповой порядок или возвращаем стартовый порядок блока.
    applyColumnsOrder(
      dragBlockState.lastColumns ?? dragBlockState.startColumns
    );
  } else {
    // Для обычных строк фиксируем текущий порядок как базовый.
    setOldColumns(getStateColumns());
  }

  // Сбрасываем состояние группового drag.
  dragBlockState = null;

  // Убираем линию вставки после завершения drag.
  clearDropIndicator();
};

const handleMoveOrder = (val: {
  draggedContext: {
    element: ITableSettingsItems<T>;
    futureIndex: number;
    index: number;
  };
}): void | boolean => {
  const element = val.draggedContext.element;

  // Обычные строки переносит сам vuedraggable.
  if (!isRowspanColumn(element)) return true;

  // Без dragBlockState запрещаем одиночное перемещение tr.
  if (!dragBlockState) return false;

  // Сохраняем будущий индекс, который рассчитал Sortable.
  const futureIndex = val.draggedContext.futureIndex;

  // Не переставляем блок внутрь самого себя.
  if (
    futureIndex >= dragBlockState.sourceIndex &&
    futureIndex < dragBlockState.sourceIndex + dragBlockState.blockLength
  ) {
    return false;
  }

  // Считаем индекс вставки всего блока.
  const targetIndex = getBlockTargetIndex(
    dragBlockState.sourceIndex,
    futureIndex,
    dragBlockState.blockLength
  );

  // Если индекс не изменился, сохранять новый порядок не нужно.
  if (targetIndex === dragBlockState.sourceIndex) {
    dragBlockState.lastColumns = null;
    clearDropIndicator();

    return false;
  }

  // Показываем линию там, куда будет вставлен весь блок.
  setDropIndicator(
    dragBlockState.sourceIndex,
    targetIndex,
    dragBlockState.blockLength
  );

  // Получаем новый порядок для всего блока.
  const columns = getColumnsAfterBlockMove(
    dragBlockState.startColumns,
    dragBlockState.sourceIndex,
    targetIndex,
    dragBlockState.blockLength
  );

  // Запоминаем последний порядок для возможного события change.
  dragBlockState.lastColumns = columns;

  // Возвращаем false, чтобы Sortable не мутировал DOM и не разрывал блок.
  return false;
};

watch(
  () => state.searchString,
  () => {
    handleSearch(state.searchString);
  }
);

const handleCancel = (): void => {
  state.checkColumns.clear();
  emits('unmount-cancel');
};

watch(
  () => props.columns,
  newVal => {
    initColumns(newVal);
  },
  { immediate: true }
);

onMounted(() => {
  setTotalCheck();
});
</script>

<style scoped>
aside.export-table {
  display: grid;
  align-content: start;
  padding: 15px;
  box-shadow: 0px 0px 22px 0px #00000008;
  background: var(--white);
  gap: 10px;
  border-radius: 10px;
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
    --red1: var(--error-dark-color);
    color: var(--red1);
  }
}

.export-table__table-buttons {
  width: 100%;
  display: flex;
  gap: 10px;
  padding: 15px;
  justify-content: center;
  background-color: var(--white);
  border-radius: 10px;
  box-shadow: 0px 0px 22px 0px #00000012;
}

.export-table__table-wrapper {
  background: transparent;
  height: calc(100vh - var(--export-table-offset, 350px));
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
    line-height: 100%;
  }
  & th.export-table__table-th_checkbox {
    width: 32px;
  }

  & th.export-table__table-th_draggable {
    width: 32px;
  }
  & th.export-table__table-th_name {
    width: 218px;
  }
}

:deep(tr.table-new-yui-kit__search) {
  --th-vertical-padding: 5px;
  --th-horizontal-padding: 5px;
  & th {
    background: var(--white);
  }
}

:deep(.export-table__row_drop-before td) {
  box-shadow: inset 0 3px 0 0 var(--primary-color);
}

:deep(.export-table__row_drop-after td) {
  box-shadow: inset 0 -3px 0 0 var(--primary-color);
}

button.export-table__table-button {
  gap: 10px;
}

.export-table__wrapper {
  display: flex;
  justify-content: center;
}
</style>
