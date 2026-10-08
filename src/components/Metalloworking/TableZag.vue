<template>
  <div
    v-if="isSomeExistValue"
    class="table-zag"
    :class="{
      'table-zag_open': !state.isHide
    }"
  >
    <div ref="table-zag-main" class="table-zag__border table-yui-kit__border">
      <table ref="table-zag-table" class="table-yui-kit">
        <tbody>
          <tr
            v-for="row in characteristicRows"
            :key="row.key"
            class="table-yui-kit__tr"
          >
            <th
              class="table-yui-kit__th left"
              data-tour-id="TableZag-Column-Stolbec1-1"
            >
              {{ row.label }}
            </th>

            <td class="table-yui-kit__td">
              <div class="table-zag__value-wrapper">
                <YTooltip
                  class="table-zag__tooltip"
                  position="top-right"
                  size="small"
                  type="black"
                  :data-testid="`${props.dataTestid}-${row.key}-Tooltip`"
                  :hint="row.value"
                  :is-can-show="getIsTooltipShown(row.key)"
                >
                  <span
                    ref="valueElements"
                    class="table-zag__value"
                    :data-characteristic-key="row.key"
                    :data-testid="`${props.dataTestid}-${row.key}-Value`"
                  >
                    {{ row.value }}
                  </span>
                </YTooltip>

                <span
                  class="table-zag__unit"
                  :data-testid="`${props.dataTestid}-${row.key}-Unit`"
                >
                  {{ row.unit }}
                </span>
              </div>
            </td>
          </tr>

          <template v-if="isLoading">
            <tr v-for="i in loadingCountRow" :key="i" class="table-yui-kit__tr">
              <th
                class="table-yui-kit__th left"
                data-tour-id="TableZag-Column-Stolbec2-2"
              >
                <YSkeleton class="table-zag__skeleton" />
              </th>

              <td class="table-yui-kit__td">
                <YSkeleton class="table-zag__skeleton" />
              </td>
            </tr>
          </template>
        </tbody>
      </table>

      <div class="table-zag__hide-block"></div>
    </div>

    <div
      v-if="state.isNeedHide"
      class="table-zag__button"
      @click.stop="handleChangeHiden"
    >
      <YIcon
        class="table-zag__icon"
        height="24"
        name="chevronDown"
        width="24"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ITableZagProps,
  ITableZagRow,
  TTableZagCharacteristicKey
} from '@/components/Metalloworking/interfaces/interfaces';
import changeStyleProperties from '@/utils/changeStyleProperties';
import { Tooltip as YTooltip } from '@pksep/yui';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  useTemplateRef,
  watch
} from 'vue';

const props = withDefaults(defineProps<ITableZagProps>(), {
  isLoading: false,
  loadingCountRow: 3,
  dataTestid: 'TableZag'
});

const tableZagCharacteristicKeys: TTableZagCharacteristicKey[] = [
  'length',
  'width',
  'height',
  'wallThickness',
  'outsideDiameter',
  'thickness',
  'areaCrossSectional'
];

const valueElements = ref<HTMLElement[]>([]);

const HEIGHT_VARIABLE_CSS_NAME = '--table-zag-height';

const mainRef = useTemplateRef('table-zag-main');
const tableZagTableRef = useTemplateRef('table-zag-table');

/**
 * Обрабатывает изменение размеров значений характеристик.
 */
const handleResizeObservedValues = (): void => {
  // После изменения размера пересчитываем все видимые значения.
  updateAllValueOverflows();
};

const resizeObserver =
  typeof ResizeObserver === 'undefined'
    ? null
    : new ResizeObserver(handleResizeObservedValues);

const overflowByKey = reactive<Record<TTableZagCharacteristicKey, boolean>>({
  length: false,
  width: false,
  height: false,
  wallThickness: false,
  outsideDiameter: false,
  thickness: false,
  areaCrossSectional: false
});

const state = reactive<{
  isNeedHide: boolean;
  isHide: boolean;
}>({
  isHide: false,
  isNeedHide: false
});

/**
 * Формирует строки характеристик заготовки для вывода в таблице.
 */
const characteristicRows = computed<ITableZagRow[]>(() => {
  const rows: ITableZagRow[] = [];

  // Добавляем только заполненные характеристики, чтобы не выводить пустые строки.
  if (props.characteristics?.length) {
    rows.push({
      key: 'length',
      label: 'Д',
      unit: 'мм',
      value: `${props.characteristics.length}`
    });
  }

  // Добавляем ширину заготовки при наличии значения.
  if (props.characteristics?.width) {
    rows.push({
      key: 'width',
      label: 'Ш',
      unit: 'мм',
      value: `${props.characteristics.width}`
    });
  }

  // Добавляем высоту заготовки при наличии значения.
  if (props.characteristics?.height) {
    rows.push({
      key: 'height',
      label: 'В',
      unit: 'мм',
      value: `${props.characteristics.height}`
    });
  }

  // Добавляем толщину стенки при наличии значения.
  if (props.characteristics?.wallThickness) {
    rows.push({
      key: 'wallThickness',
      label: 'ТС',
      unit: 'мм',
      value: `${props.characteristics.wallThickness}`
    });
  }

  // Добавляем наружный диаметр при наличии значения.
  if (props.characteristics?.outsideDiameter) {
    rows.push({
      key: 'outsideDiameter',
      label: 'НД',
      unit: 'мм',
      value: `${props.characteristics.outsideDiameter}`
    });
  }

  // Добавляем толщину заготовки при наличии значения.
  if (props.characteristics?.thickness) {
    rows.push({
      key: 'thickness',
      label: 'Т',
      unit: 'мм',
      value: `${props.characteristics.thickness}`
    });
  }

  // Добавляем площадь поперечного сечения при наличии значения.
  if (props.characteristics?.areaCrossSectional) {
    rows.push({
      key: 'areaCrossSectional',
      label: 'ПС',
      unit: 'м.кв',
      value: `${props.characteristics.areaCrossSectional}`
    });
  }

  return rows;
});

/**
 * Проверяет, есть ли данные для отображения таблицы заготовки.
 */
const isSomeExistValue = computed(() => {
  // Таблица нужна, если есть хотя бы одна строка или включен skeleton.
  return characteristicRows.value.length > 0 || props.isLoading;
});

watch(
  () => state.isHide,
  () => {
    changeMaxHeigh();
  }
);

/**
 * Проверяет, является ли строка ключом характеристики TableZag.
 * @param value - Значение из dataset DOM-элемента.
 * @returns true, если значение является ключом характеристики.
 */
const isTableZagCharacteristicKey = (
  value: string | undefined
): value is TTableZagCharacteristicKey => {
  // Dataset может быть пустым, поэтому сначала проверяем тип значения.
  return (
    typeof value === 'string' &&
    tableZagCharacteristicKeys.includes(value as TTableZagCharacteristicKey)
  );
};

/**
 * Возвращает ключ характеристики из DOM-элемента.
 * @param element - DOM-элемент числового значения.
 * @returns Ключ характеристики или null.
 */
const getCharacteristicKeyFromElement = (
  element: HTMLElement
): TTableZagCharacteristicKey | null => {
  const key = element.dataset.characteristicKey;

  // Защищаемся от некорректного dataset перед записью в reactive-объект.
  return isTableZagCharacteristicKey(key) ? key : null;
};

/**
 * Возвращает признак отображения подсказки для характеристики.
 * @param key - Ключ характеристики.
 * @returns true, если значение обрезано троеточием.
 */
const getIsTooltipShown = (key: TTableZagCharacteristicKey): boolean => {
  // Tooltip нужен только когда текст физически не помещается в одну строку.
  return overflowByKey[key];
};

/**
 * Сбрасывает признаки переполнения для скрытых или удаленных строк.
 */
const resetOverflowState = (): void => {
  for (const key of tableZagCharacteristicKeys) {
    // Перед новым расчетом считаем, что строка не переполнена.
    overflowByKey[key] = false;
  }
};

/**
 * Обновляет признак переполнения для одного значения.
 * @param element - DOM-элемент числового значения.
 */
const updateValueOverflow = (element: HTMLElement): void => {
  const key = getCharacteristicKeyFromElement(element);

  if (!key) {
    // Без ключа нельзя безопасно записать результат измерения.
    return;
  }

  // scrollWidth больше clientWidth означает, что текст обрезан ellipsis.
  overflowByKey[key] = element.scrollWidth > element.clientWidth;
};

/**
 * Пересчитывает переполнение для всех отображаемых значений.
 */
const updateAllValueOverflows = (): void => {
  resetOverflowState();

  for (const element of valueElements.value) {
    // Каждую видимую строку измеряем отдельно из-за разных единиц измерения.
    updateValueOverflow(element);
  }
};

/**
 * Синхронизирует ResizeObserver с актуальными DOM-элементами значений.
 */
const syncObservedValueElements = (): void => {
  // Обновляем список наблюдаемых элементов после каждого изменения строк.
  resizeObserver?.disconnect();

  for (const element of valueElements.value) {
    // Наблюдаем за шириной числа, чтобы tooltip обновлялся при изменении td.
    resizeObserver?.observe(element);
  }

  // После синхронизации сразу обновляем состояние tooltip.
  updateAllValueOverflows();
};

const handleChangeHiden = (): void => {
  state.isHide = !state.isHide;
};

const changeMaxHeigh = (): void => {
  if (!mainRef.value || !tableZagTableRef.value) return;

  if (state.isHide) {
    changeStyleProperties(
      {
        [HEIGHT_VARIABLE_CSS_NAME]: ''
      },
      mainRef.value
    );

    return;
  }

  changeStyleProperties(
    {
      [HEIGHT_VARIABLE_CSS_NAME]: `${tableZagTableRef.value.clientHeight + 4}px `
    },
    mainRef.value
  );
};

/**
 * Обрабатывает изменение набора характеристик.
 */
const handleCharacteristicRowsChange = (): void => {
  nextTick(() => {
    // После изменения характеристик пересчитываем ellipsis по новым строкам.
    syncObservedValueElements();
  });
};

const initHeighTable = (): void => {
  if (!tableZagTableRef.value || !mainRef.value) return;

  if (tableZagTableRef.value.clientHeight <= 94) {
    return;
  }

  state.isHide = true;
  state.isNeedHide = true;
};

/**
 * Обрабатывает монтирование компонента.
 */
const handleMounted = (): void => {
  // Размеры td доступны после монтирования компонента.
  syncObservedValueElements();

  initHeighTable();
};

/**
 * Обрабатывает размонтирование компонента.
 */
const handleBeforeUnmount = (): void => {
  // Освобождаем ResizeObserver, чтобы он не держал ссылки на DOM.
  resizeObserver?.disconnect();
};

watch(characteristicRows, handleCharacteristicRowsChange, {
  deep: true
});

onMounted(handleMounted);

onBeforeUnmount(handleBeforeUnmount);
</script>

<style scoped>
table.table-yui-kit {
  border: initial;
  margin: 0;
  table-layout: fixed;
  width: 100%;
}

.table-zag {
  position: relative;
  margin-bottom: 0;
  transition: all 0.2s ease;
}

.table-zag_open {
  margin-bottom: 27px;
}

.table-zag__border {
  position: relative;
  max-height: var(--table-zag-height, 94px);
  overflow: hidden;

  transition: all 0.2s ease;
}

div.table-yui-kit__border {
  width: 100%;
}

table.table-yui-kit th.table-yui-kit__th {
  background-color: var(--table-surface-header);
  color: var(--text-primary);
  width: 40px;
  transition: all 0.2s ease;
}

table.table-yui-kit th.table-yui-kit__th,
table.table-yui-kit td.table-yui-kit__td {
  font-size: 14px;
  padding: 6.5px 5px;
}

table.table-yui-kit td.table-yui-kit__td {
  min-width: 0;
}

table.table-yui-kit tr.table-yui-kit__tr {
  --background: var(--surface-overlay);
  &:hover {
    --background: var(--surface-overlay);
    --cursor: normal;
  }
}

.table-zag td.table-yui-kit__td {
  background-color: var(--table-surface);
}

table.table-yui-kit th.table-yui-kit__th:first-child {
  border-radius: 0;
}

.left {
  text-align: left;
}

.table-zag__skeleton {
  min-height: 1lh;
}

.table-zag__value-wrapper {
  display: grid;
  grid-template-columns: minmax(0, 1fr) max-content;
  align-items: center;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
}

table.table-yui-kit td.table-yui-kit__td .table-zag__value-wrapper {
  margin: 0;
}

.table-zag__tooltip {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
}

table.table-yui-kit td.table-yui-kit__td .table-zag__tooltip {
  margin: 0;
}

.table-zag__value {
  display: block;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-zag__unit {
  min-width: max-content;
  margin-left: 4px;
}

.table-zag__button {
  position: absolute;

  z-index: 3;

  top: calc(100% - 24px - 3px);
  left: 50%;

  transform: translateX(-50%);

  height: 24px;
  width: 24px;

  display: flex;
  justify-content: center;
  align-items: center;

  border-radius: 50%;
  border: 0.5px solid var(--border-table);

  background-color: var(--surface-overlay);

  transition: all 0.2s ease;
}

.table-zag_open .table-zag__button {
  top: calc(100% + 2px);
}

.table-zag__hide-block {
  position: absolute;
  z-index: 2;
  top: calc(100% - 15px);
  left: 0;
  width: 100%;
  height: 15px;
  transition: all 0.2s ease;

  background-color: var(--table-surface);
}

.table-zag_open .table-zag__hide-block {
  top: 100%;
  height: 0;
}

.table-zag__icon {
  transition: all 0.2s ease;
}

.table-zag_open .table-zag__icon {
  transform: scaleY(-100%);
}
</style>
