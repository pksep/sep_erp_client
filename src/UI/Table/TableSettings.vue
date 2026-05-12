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
            :item-key="getDragItemKey"
            :list="state.dragItems"
            :move="handleMove"
            @change="handleChangeOrder"
            @end="handleEndOrder"
            @start="handleStartOrder"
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
                        {{ position.label }}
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
          :disabled="props.disabledAction"
          @click="handleSave"
        >
          <template #default> Сохранить </template>
        </YButton>
      </slot>
    </div>
  </aside>
</template>

<script setup lang="ts" generic="T extends string | number, ExportData">
import { nextTick, onMounted, reactive, watch } from 'vue';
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

const emits = defineEmits<ITableSettingsEmits<T>>();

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

const state = reactive<{
  checkColumns: Set<T>;
  columns: ITableSettingsItems<T>[];
  dragItems: TableSettingsDragItem<T>[];
  oldColumns: ITableSettingsItems<T>[];
  rollbackColumns: ITableSettingsItems<T>[];
  searchString: string;
  totalChecked: boolean;
}>({
  checkColumns: props.checkColumns ?? new Set<T>(),
  columns: [],
  dragItems: [],
  oldColumns: [],
  rollbackColumns: [],
  searchString: '',
  totalChecked: false
});

/**
 * Читает выбранные колонки в исходном generic-типе.
 * @returns Набор выбранных полей колонок.
 */
const getStateCheckColumns = (): Set<T> => {
  // Приведение компенсирует Vue UnwrapRef для generic-значений Set.
  return state.checkColumns as unknown as Set<T>;
};

/**
 * Отправляет наружу актуальный набор выбранных колонок.
 */
const unmountSelect = (): void => {
  // Родитель получает тот же Set, который использует локальное состояние.
  emits('unmount-select', getStateCheckColumns());
};

/**
 * Выбирает или снимает выбор со всех доступных колонок.
 * @param isSelected - Состояние общего чекбокса.
 */
const handleCheckAll = (isSelected: boolean | null): void => {
  // null приходит из indeterminate-состояния и не должен менять выбор.
  if (isSelected === null) return;

  // Работаем с Set<T>, а не с unwrap-типом reactive.
  const checkColumns = getStateCheckColumns();

  if (isSelected) {
    // При выборе добавляем все поля текущего списка.
    getStateColumns().forEach(item => {
      // field опциональный, поэтому пустые значения не добавляются в Set<T>.
      if (item.field !== undefined) checkColumns.add(item.field);
    });
  } else {
    // При снятии выбора очищаем весь набор.
    checkColumns.clear();
  }

  // Синхронизируем выбранные колонки с родителем.
  unmountSelect();

  // Пересчитываем состояние общего чекбокса.
  setTotalCheck();
};

/**
 * Переключает выбор одной колонки.
 * @param id - Идентификатор колонки.
 */
const handleSelect = (id?: T): void => {
  // Колонки без field нельзя сохранить в Set<T>.
  if (id === undefined) return;

  // Работаем с Set<T>, а не с unwrap-типом reactive.
  const checkColumns = getStateCheckColumns();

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
  unmountSelect();
};

/**
 * Проверяет, выбрана ли колонка.
 * @param id - Идентификатор колонки.
 * @returns true, если колонка выбрана.
 */
const isColumnSelected = (id?: T): boolean => {
  // Колонки без field не могут быть выбраны.
  if (id === undefined) return false;

  // Проверка идет по типизированному Set<T>.
  return getStateCheckColumns().has(id);
};

/**
 * Обновляет состояние общего чекбокса.
 */
const setTotalCheck = (): void => {
  // Переводим Set в массив, чтобы сравнить количество выбранных колонок.
  const chekectColumns = Array.from(getStateCheckColumns());

  // Общий чекбокс включен только когда выбраны все видимые колонки.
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
 * Возвращает стабильный ключ группы для vuedraggable.
 * @param item - Группа колонок, которая переносится как один элемент.
 * @returns Ключ группы.
 */
const getDragItemKey = (item: TableSettingsDragItem<T>): string | number => {
  // id создается из первой колонки группы и не зависит от position.
  return item.id;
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
 * Записывает группы колонок с корректным типом reactive.
 * @param items - Группы, которые отображает vuedraggable.
 */
const setStateDragItems = (items: TableSettingsDragItem<T>[]): void => {
  // Приведение компенсирует Vue UnwrapRef для generic-структуры.
  state.dragItems = items as typeof state.dragItems;
};

/**
 * Читает группы колонок в исходном generic-типе.
 * @returns Текущие draggable-группы.
 */
const getStateDragItems = (): TableSettingsDragItem<T>[] => {
  // Runtime-структура не меняется, приводится только тип TypeScript.
  return state.dragItems as unknown as TableSettingsDragItem<T>[];
};

/**
 * Читает снимок предыдущего порядка колонок.
 * @returns Колонки в порядке до текущего drag/drop.
 */
const getOldColumns = (): ITableSettingsItems<T>[] => {
  // Runtime-структура не меняется, приводится только тип TypeScript.
  return state.oldColumns as unknown as ITableSettingsItems<T>[];
};

/**
 * Читает снимок порядка на начало текущего drag/drop.
 * @returns Колонки в порядке до начала перетаскивания.
 */
const getRollbackColumns = (): ITableSettingsItems<T>[] => {
  // Runtime-структура не меняется, приводится только тип TypeScript.
  return state.rollbackColumns as unknown as ITableSettingsItems<T>[];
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
 * Сохраняет порядок, к которому можно откатиться при запрещенном drop.
 * @param cols - Колонки до начала drag/drop.
 */
const setRollbackColumns = (cols: ITableSettingsItems<T>[]): void => {
  // Снимок должен пережить промежуточные мутации vuedraggable.
  state.rollbackColumns = cloneColumns(cols) as typeof state.rollbackColumns;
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
 * Возвращает количество disabled-групп в начале списка.
 * @param items - Группы колонок.
 * @returns Размер фиксированного префикса.
 */
const getDisabledPrefixLength = (items: TableSettingsDragItem<T>[]): number => {
  let length = 0;

  for (const item of items) {
    // Считаем только непрерывный disabled-блок с начала.
    if (!item.disabled) break;
    length += 1;
  }

  return length;
};

/**
 * Возвращает количество disabled-групп в конце списка.
 * @param items - Группы колонок.
 * @returns Размер фиксированного суффикса.
 */
const getDisabledSuffixLength = (items: TableSettingsDragItem<T>[]): number => {
  let length = 0;

  for (let index = items.length - 1; index >= 0; index -= 1) {
    // Считаем только непрерывный disabled-блок с конца.
    if (!items[index]?.disabled) break;
    length += 1;
  }

  return length;
};

/**
 * Проверяет, что фиксированный disabled-префикс остался в начале.
 * @param items - Новый порядок групп.
 * @param previousItems - Порядок групп до drag/drop.
 * @returns true, если префикс не нарушен.
 */
const isDisabledPrefixValid = (
  items: TableSettingsDragItem<T>[],
  previousItems: TableSettingsDragItem<T>[]
): boolean => {
  const prefixLength = getDisabledPrefixLength(previousItems);

  // Если disabled-префикса нет, ограничивать начало списка не нужно.
  if (!prefixLength) return true;

  return previousItems
    .slice(0, prefixLength)
    .every((previousItem, index) => items[index]?.id === previousItem.id);
};

/**
 * Проверяет, что фиксированный disabled-суффикс остался в конце.
 * @param items - Новый порядок групп.
 * @param previousItems - Порядок групп до drag/drop.
 * @returns true, если суффикс не нарушен.
 */
const isDisabledSuffixValid = (
  items: TableSettingsDragItem<T>[],
  previousItems: TableSettingsDragItem<T>[]
): boolean => {
  const suffixLength = getDisabledSuffixLength(previousItems);

  // Если disabled-суффикса нет, ограничивать конец списка не нужно.
  if (!suffixLength) return true;

  const previousSuffix = previousItems.slice(
    previousItems.length - suffixLength
  );
  const currentSuffix = items.slice(items.length - suffixLength);

  return previousSuffix.every(
    (previousItem, index) => currentSuffix[index]?.id === previousItem.id
  );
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
    getRollbackColumns().length ? getRollbackColumns() : getOldColumns()
  );

  if (!isDisabledPrefixValid(items, previousItems)) return false;
  if (!isDisabledSuffixValid(items, previousItems)) return false;

  return previousItems.every((previousItem, index) => {
    if (!previousItem.disabled) return true;

    // disabled-группа не должна менять индекс даже при переносе других групп.
    return items[index]?.id === previousItem.id;
  });
};

/**
 * Возвращает колонки для отката текущего drag/drop.
 * @returns Снимок начала drag/drop или последний валидный порядок.
 */
const getColumnsForRollback = (): ITableSettingsItems<T>[] => {
  // Во время drag/drop главным источником отката является start-снимок.
  return getRollbackColumns().length ? getRollbackColumns() : getOldColumns();
};

/**
 * Откатывает порядок после завершения текущего DOM-обновления vuedraggable.
 */
const rollbackInvalidOrder = (): void => {
  const columns = getColumnsForRollback();

  // nextTick нужен, чтобы откат не был перезаписан поздней мутацией Sortable.
  void nextTick(() => {
    applyColumnsOrder(columns);
  });
};

/**
 * Строит порядок групп, который получится после перемещения.
 * @param event - Событие vuedraggable move.
 * @returns Предполагаемый порядок групп или null, если индексы неизвестны.
 */
const getNextDragItemsByMoveEvent = (
  event: TableSettingsMoveEvent<T>
): TableSettingsDragItem<T>[] | null => {
  const currentIndex = event.draggedContext?.index;
  const futureIndex =
    event.draggedContext?.futureIndex ?? event.relatedContext?.index;

  if (currentIndex === undefined || futureIndex === undefined) return null;

  // Копия нужна, чтобы не мутировать state во время проверки move.
  const items = [...getStateDragItems()];
  const [movedItem] = items.splice(currentIndex, 1);

  if (!movedItem) return null;

  // Вставляем переносимую группу на предполагаемую позицию.
  items.splice(futureIndex, 0, movedItem);

  return items;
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

  const nextItems = getNextDragItemsByMoveEvent(event);

  // Если Sortable не дал индексы, финальная проверка сработает в change.
  if (!nextItems) return true;

  // Запрещаем перенос перед/за фиксированные disabled-группы.
  return isDisabledDragOrderValid(nextItems);
};

/**
 * Сохраняет порядок на начало drag/drop.
 */
const handleStartOrder = (): void => {
  // Этот снимок используется для отката, если элемент положили за disabled-блок.
  setRollbackColumns(getStateColumns());
};

/**
 * Разворачивает draggable-группы обратно в плоский список колонок.
 * @param items - Группы после перестановки.
 * @returns Плоский список колонок в новом порядке.
 */
const getColumnsFromDragItems = (
  items: TableSettingsDragItem<T>[] = getStateDragItems()
): ITableSettingsItems<T>[] => {
  // Итоговый порядок остается плоским, чтобы emit/props работали как раньше.
  return items.flatMap(item => item.columns);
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

  // vuedraggable получает уже сгруппированный список для цельного переноса.
  setStateDragItems(createDragItems(normalizedColumns));

  // Снимок нужен для корректного следующего change/move.
  setOldColumns(normalizedColumns);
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
  getStateCheckColumns().clear();

  if (key !== '') {
    // Фильтруем исходные колонки без мутации props.
    const filteredColumns = (props.columns ?? []).filter(col =>
      key
        .toLowerCase()
        .split(' ')
        .every(val => {
          // Для поиска используем перевод, если он настроен.
          const field = col.label;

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
 * Сохраняет порядок после drag/drop.
 */
const handleChangeOrder = (): void => {
  const dragItems = getStateDragItems();

  if (!isDisabledDragOrderValid(dragItems)) {
    // Если Sortable успел изменить порядок, возвращаем последний валидный снимок.
    rollbackInvalidOrder();
    return;
  }

  // vuedraggable уже переставил группы в state.dragItems.
  const columns = getColumnsFromDragItems(dragItems);

  // Разворачиваем группы, нормализуем position и пересобираем группы.
  applyColumnsOrder(columns);
};

/**
 * Проверяет порядок после завершения drag/drop и откатывает недопустимый drop.
 */
const handleEndOrder = (): void => {
  const dragItems = getStateDragItems();

  if (isDisabledDragOrderValid(dragItems)) return;

  // end страхует случаи, когда Sortable не отдал корректный futureIndex в move.
  rollbackInvalidOrder();
};

/**
 * Сбрасывает локальный выбор и сообщает родителю об отмене.
 */
const handleCancel = (): void => {
  // Очищаем выбранные колонки в локальном состоянии.
  getStateCheckColumns().clear();

  // Родитель закрывает/откатывает настройки.
  emits('unmount-cancel');
};

const handleSave = (): void => {
  emits('unmount-save', getStateColumns());
};

watch(
  () => state.searchString,
  () => {
    // Поиск всегда строит новый список колонок из исходных props.
    handleSearch(state.searchString);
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

onMounted(() => {
  // После первичной отрисовки синхронизируем общий чекбокс.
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
  border-top: 0.5px solid var(--border-color, #e8e8e8);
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
    inset 0.5px 0 0 var(--border-color, #e8e8e8),
    inset -0.5px 0 0 var(--border-color, #e8e8e8);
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
