<template>
  <YTable
    class="metalloworking-table"
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #head>
      <YHeadTableRow
        class="metalloworking-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_checkbox"
          data-tour-id="MetalloworkingTable-HeadRow-TotalCheckbox"
          :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox`"
        >
          <div
            class="metalloworking-table__wrapper"
            :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper`"
          >
            <YCheckbox
              v-model="state.isTotalSelect"
              class="metalloworking-table__checkbox"
              size="small"
              :data-testid="`${props.dataTestid}-HeadRow-TotalCheckbox-Wrapper-Checkbox`"
              :disabled="isDisabledTotalCheckbox"
              @change="handleTotalSelect"
            />
          </div>
        </YTableTh>

        <YTableTh
          class="metalloworking-table__th metalloworking-table__th_popover"
          data-tour-id="MetalloworkingTable-HeadRow-Popover"
          :data-testid="`${props.dataTestid}-HeadRow-Popover`"
        />

        <component
          :is="
            headItem.headerLabel({
              key: headItem.key,
              selected: props.selectedColumns.has(headItem.key)
            })
          "
          v-for="headItem in sortedHeaderItems"
          :key="headItem.key"
        />
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="metalloworking-table__search"
        data-tour-id="MetalloworkingTable-Search"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="row in SKELETON_ROWS_COUNT"
          :key="row"
          class="metalloworking-table__row"
          :data-testid="`${props.dataTestid}-SkeletonRow${row}`"
        >
          <YTableTd class="metalloworking-table__td center">
            <YSkeleton class="metalloworking-table__skeleton" />
          </YTableTd>

          <YTableTd class="metalloworking-table__td center">
            <YSkeleton class="metalloworking-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColumnItemsBody"
            :key="column.key"
            class="metalloworking-table__td center"
            :data-testid="`${props.dataTestid}-SkeletonRow${row}-Cell${column.key}`"
          >
            <TableZag
              v-if="column.key === tablesEnumConfig.workpieceParameters"
              is-loading
              :characteristics="{}"
            />

            <YSkeleton
              v-else
              class="metalloworking-table__skeleton"
              :class="getSkeletonClass(column.key)"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(item, idx) in state.items"
          :key="item.id"
          class="metalloworking-table__row"
          :data-testid="`${props.dataTestid}-Row${idx}`"
          @click="handleSelect(item, !item.isSelected)"
        >
          <!-- checkbox -->
          <YTableTd
            class="metalloworking-table__td"
            :data-testid="`${props.dataTestid}-Row${idx}-Checkbox`"
          >
            <div
              class="metalloworking-table__wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper`"
            >
              <YCheckbox
                v-model="item.isSelected"
                class="metalloworking-table__checkbox"
                size="small"
                :data-testid="`${props.dataTestid}-Row${idx}-Checkbox-Wrapper-Checkbox`"
                @change="value => handleSelect(item, value)"
                @click.stop
              />
            </div>
          </YTableTd>

          <!-- Заказы, операции и др. -->
          <YTableTd
            class="metalloworking-table__td"
            :data-testid="`${props.dataTestid}-Row${idx}-Popover`"
            @click.stop="togglePopover(item.id, $event)"
          >
            <div
              class="metalloworking-table__wrapper"
              :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper`"
            >
              <ActionPopover
                class="metalloworking-table__popover"
                tooltip="Список заказов и др."
                :data-testid="`${props.dataTestid}-Row${idx}-Popover-Wrapper-Popover`"
                :is-show="statePopovers.popoverOpen[item.id]"
                :options="item.popovers"
                @click.stop="togglePopover(item.id, $event)"
                @close="closePopover(item.id)"
              />
            </div>
          </YTableTd>

          <template v-for="column in sortedColumnItemsBody" :key="column.key">
            <component :is="column.render({ item, idx })" />
          </template>
        </YTableRow>

        <YTableRow
          v-if="props.isPaginating"
          class="metalloworking-table__row"
          :data-testid="`${props.dataTestid}-PaginationSkeletonRow`"
        >
          <YTableTd class="metalloworking-table__td center">
            <YSkeleton class="metalloworking-table__skeleton" />
          </YTableTd>

          <YTableTd class="metalloworking-table__td center">
            <YSkeleton class="metalloworking-table__skeleton" />
          </YTableTd>

          <YTableTd
            v-for="column in sortedColumnItemsBody"
            :key="column.key"
            class="metalloworking-table__td center"
            :data-testid="`${props.dataTestid}-PaginationSkeletonCell${column.key}`"
          >
            <TableZag
              v-if="column.key === tablesEnumConfig.workpieceParameters"
              is-loading
              :characteristics="{}"
            />

            <YSkeleton
              v-else
              class="metalloworking-table__skeleton"
              :class="getSkeletonClass(column.key)"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalShipmentsToIzed
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalShipmentsToIzed${state?.selectedDetalId}`"
          :open="state.isShowOrders"
          :type="EntityTypes.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedDetalId"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalOperationPathMetaloworking
          :acess="hasAcess"
          :data-testid="`${props.dataTestid}-ModalOperationPathMetaloworking${state?.selectedMetalloworkingId}`"
          :metaloworkingId="state.selectedMetalloworkingId"
          :open="state.isShowOperations"
          @unmount-close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectedDetalId"
          :acess="hasAcess"
          :open="state.isShowBelongin"
          :type="IzdType.detal"
          @unmount-close="unmountCloseModal"
        />

        <ModalDescription
          :data-testid="`${props.dataTestid}-ModalDescription`"
          :open="state.isShowDescription"
          :parametrs="state.selectDescription"
          @unmount-close="unmountCloseModal"
        />

        <ModalAttachFileComponent
          v-model="state.selectedDocuments"
          :data-testid="`${props.dataTestid}-ModalAttachFileComponent`"
          :open="state.isShowDocument"
          @close="unmountCloseModal"
        />

        <ModalNeedShipmentsToSclad
          :id="state.selectNeedShipmentDetalId"
          :open="!!state.selectNeedShipmentDetalId"
          :type="IzdType.detal"
          @unmount-close="state.selectNeedShipmentDetalId = null"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { ORDERS_LIST_VIEW_POLICY } from '@/utils/permissions/permission-policies';
import ActionPopover from '@/UI/ActionPopover/ActionPopover.vue';
import {
  IMetalloworkingExtensionTableItem,
  IMetalloworkingTableEmit,
  IMetalloworkingTableItemWithActions,
  IMetalloworkingTableProps
} from '@/components/Metalloworking/interfaces/interfaces';
import TableZag from '@/components/Metalloworking/TableZag.vue';
import usePopover from '@/extensions/popover/use-popover';
import { useDetalStore } from '@/stores/detal';
import useTablesStore from '@/stores/tables';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getAlertIsNotExistMainTime from '@/utils/operation/getAlertIsNotExistMainTime';
import {
  IzdType,
  ModelDocuments,
  ModuleInclude,
  EntityTypes,
  tablesEnumConfig,
  metalloworkingTableConfig,
  ProductionPlanSortField
} from '@pksep/zod-shared';
import { storeToRefs } from 'pinia';
import {
  computed,
  defineAsyncComponent,
  h,
  onMounted,
  reactive,
  withDirectives,
  type VNodeChild,
  watch
} from 'vue';
import { TableTd, TableTh, Tooltip as YTooltip } from '@pksep/yui';
import {
  ITableHeaderRenderData,
  ITableSortItem,
  ITableSortThItem,
  ITableSortThItemWithNumber
} from '@/UI/interfaces/interfaces';
import TableThSort from '@/UI/Table/TableThSort.vue';
import { TOrderedCalculatedCreatedAndNeedTimeSortField } from '@/utils/interface/sorting';
import { isSortDescActive } from '@/utils/guards/sorting/is-sort-desc-active';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import vNumberColored from '@/utils/directives/v-number-colored';
import vPermissionDisabled from '@/utils/directives/v-permission-disabled';
import { usePermissionsStore } from '@/stores/permissions';
import {
  DETALS_VIEW_PERMISSION,
  WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS
} from '@/utils/permissions/permission-policies';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);

const ModalOperationPathMetaloworking = defineAsyncComponent(
  () =>
    import('@/components/Metalloworking/ModalOperationPathMetaloworking.vue')
);

const ModalShipmentsToIzed = defineAsyncComponent(
  () => import('@/components/Sclad/ModalShipmentsToIzed.vue')
);
const ModalNeedShipmentsToSclad = defineAsyncComponent(
  () => import('@/components/Sclad/ModalNeedShipmentsToSclad.vue')
);
const ModalAttachFileComponent = defineAsyncComponent(
  () => import('@/components/FileBase/ModalAttachFileComponent.vue')
);
const ModalDescription = defineAsyncComponent(
  () => import('@/UI/ModalDescription.vue')
);
defineOptions({
  name: 'MetalloworkingTable'
});

const SKELETON_ROWS_COUNT = 15;

const detalStore = useDetalStore();
const permissionsStore = usePermissionsStore();

const tablesStore = useTablesStore();
const { configTables } = storeToRefs(tablesStore);

const props = withDefaults(defineProps<IMetalloworkingTableProps>(), {
  selectedColumns: () => new Set(),
  dataTestid: 'MetalloworkingTable',
  isErrorFetch: false
});

const emit = defineEmits<IMetalloworkingTableEmit>();

/**
 * Запрашивает повторную загрузку данных металлообработки у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими параметрами таблицы.
  emit('unmount-refresh');
};

const { closePopover, togglePopover, state: statePopovers } = usePopover();

const state = reactive<{
  searchValue: string;
  items: IMetalloworkingTableItemWithActions[];
  isTotalSelect: boolean;
  isShowOrders: boolean;
  isShowDetal: boolean;
  isShowOperations: boolean;
  isShowDescription: boolean;
  isShowBelongin: boolean;
  isShowDocument: boolean;
  selectedDetalId: number | null;
  selectDescription: string;
  selectedDetal: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  selectedMetalloworkingId: number | null;
  selectedDocuments: ModelDocuments[];
  selectNeedShipmentDetalId: number | null;
  sortThColumns: Record<
    TOrderedCalculatedCreatedAndNeedTimeSortField,
    ITableSortThItemWithNumber<TOrderedCalculatedCreatedAndNeedTimeSortField>
  >;
}>({
  searchValue: props.searchValue || '',
  items: [],
  isTotalSelect: false,
  isShowOrders: false,
  isShowDescription: false,
  isShowDetal: false,
  isShowBelongin: false,
  isShowOperations: false,
  isShowDocument: false,
  selectedDetalId: null,
  selectedDetal: null,
  selectDescription: '',
  selectedMetalloworkingId: null,
  selectedDocuments: [],
  selectNeedShipmentDetalId: null,
  sortThColumns: {
    [ProductionPlanSortField.calculateNeedsTime]: {
      sortField: ProductionPlanSortField.calculateNeedsTime,
      sortDesc: undefined,
      number: 0
    },

    [ProductionPlanSortField.calculatedCreateTime]: {
      sortField: ProductionPlanSortField.calculatedCreateTime,
      sortDesc: false,
      number: 0
    },

    [ProductionPlanSortField.orderedByProduction]: {
      sortField: ProductionPlanSortField.orderedByProduction,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.productionDelay]: {
      sortField: ProductionPlanSortField.productionDelay,
      sortDesc: undefined,
      number: 0
    },
    [ProductionPlanSortField.calculatedStartTimeDelay]: {
      sortField: ProductionPlanSortField.calculatedStartTimeDelay,
      sortDesc: undefined,
      number: 0
    }
  }
});

const selectedIds = computed(() =>
  state.items.filter(item => item.isSelected).map(item => item.id)
);

const visibleColumns = computed<tablesEnumConfig[]>(() =>
  props.sortArr?.length
    ? props.sortArr
    : configTables.value?.metalworking
        ?.filter(item => item.isShow)
        ?.map(item => item.columnName) || metalloworkingTableConfig
);

/**
 * Сортирует колонки по сохраненным позициям, если они переданы в props.
 */
const sortedColumnItems = computed<MetalloworkingColumn[]>(() => {
  if (!props.sortArr?.length) return visibleItems.value;

  return [...visibleItems.value].sort(
    (firstColumn, secondColumn) =>
      getSortIndex(firstColumn.key) - getSortIndex(secondColumn.key)
  );
});

/**
 * Возвращает элементы заголовка в актуальном порядке.
 */
const sortedHeaderItems = computed<MetalloworkingColumn[]>(
  () => sortedColumnItems.value
);

/**
 * Возвращает элементы тела таблицы в актуальном порядке.
 */
const sortedColumnItemsBody = computed<MetalloworkingColumn[]>(
  () => sortedColumnItems.value
);

const isDisabledTotalCheckbox = computed(() => state.items.length === 0);

const hasAcess = computed(() =>
  permissionsStore.canRequirement(
    WAREHOUSE_METALWORKING_ORDERS_PERMISSIONS.update
  )
);

type MetalloworkingTableRenderData = {
  item: IMetalloworkingTableItemWithActions;
  idx: number;
};

type MetalloworkingColumn = ITableSortItem<tablesEnumConfig>;

const thClassByKey: Partial<Record<tablesEnumConfig, string>> = {
  [tablesEnumConfig.startTime]: 'metalloworking-table__th_start-time',
  // В фиксированной таблице ширина нужна и для добавленного в старый конфиг поля.
  [tablesEnumConfig.workStartReadinessDelay]:
    'metalloworking-table__th_production-delay',
  [tablesEnumConfig.calculatedStartTimeDelay]:
    'metalloworking-table__th_production-delay',
  [tablesEnumConfig.number]: 'metalloworking-table__th_number',
  [tablesEnumConfig.image]: 'metalloworking-table__th_image',
  [tablesEnumConfig.designation]: 'metalloworking-table__th_designation',
  [tablesEnumConfig.name]: 'metalloworking-table__th_name',
  [tablesEnumConfig.productionDelay]:
    'metalloworking-table__th_production-delay',
  [tablesEnumConfig.calculatedCreateTime]:
    'metalloworking-table__th_calculated-create-time',
  [tablesEnumConfig.calculateNeedsTime]:
    'metalloworking-table__th_calculate-needs-time',
  [tablesEnumConfig.orderedByProduction]:
    'metalloworking-table__th_ordered-by-production',
  [tablesEnumConfig.ordered]: 'metalloworking-table__th_orderd',
  [tablesEnumConfig.workpieceParameters]: 'metalloworking-table__th_workpieces',
  [tablesEnumConfig.material]: 'metalloworking-table__th_material',
  [tablesEnumConfig.readyInProcent]: 'metalloworking-table__th_readness',
  [tablesEnumConfig.timeToProduction]: 'metalloworking-table__th_time',
  [tablesEnumConfig.waste]: 'metalloworking-table__th_waste'
};

/**
 * Возвращает классы skeleton для колонок с особым размером.
 * @param columnKey - Ключ колонки таблицы.
 * @returns CSS-классы skeleton.
 */
const getSkeletonClass = (columnKey?: tablesEnumConfig): string[] => {
  // Изображение должно занимать тот же размер, что и обычная картинка строки.
  if (columnKey === tablesEnumConfig.image) {
    return ['metalloworking-table__skeleton_image'];
  }

  return [];
};

/**
 * Рендерит текст заголовка с подсказкой полного названия колонки.
 * @param label - Полное название колонки.
 * @param dataTestId - Идентификатор заголовка для тестов.
 * @param withTooltip - Нужно ли оборачивать текст в tooltip.
 * @returns VNode текста заголовка с tooltip.
 */
const renderMetalloworkingHeaderLabel = (
  label: string,
  dataTestId: string,
  withTooltip = true
): VNodeChild => {
  if (!withTooltip) {
    // Без tooltip возвращаем обычный текст заголовка.
    return label;
  }

  return h(
    YTooltip,
    {
      class: 'metalloworking-table__tooltip',
      hint: label,
      position: 'top-right',
      'data-testid': `${dataTestId}-Tooltip`
    },
    {
      default: () => {
        // Tooltip сохраняет полный текст при переносе сжатого заголовка.
        return label;
      }
    }
  );
};

/**
 * Рендерит th заголовка для конкретной колонки.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов.
 * @param dataTourId - Идентификатор для тура.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка.
 */
const renderMetalloworkingHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  withTooltip = true
): VNodeChild =>
  h(
    TableTh,
    {
      class: [
        'metalloworking-table__th',
        thClassByKey[data.key],
        {
          'metalloworking-table__th_selected': data.selected
        }
      ],
      'data-testid': dataTestId,
      'data-tour-id': dataTourId
    },
    {
      default: () =>
        renderMetalloworkingHeaderLabel(label, dataTestId, withTooltip)
    }
  );

/**
 * Рендерит th заголовка с управлением сортировкой.
 * @param data - Данные состояния заголовка.
 * @param label - Текст заголовка.
 * @param dataTestId - Идентификатор для тестов.
 * @param dataTourId - Идентификатор для тура.
 * @param sortType - Поле сортировки.
 * @param withTooltip - Нужно ли показывать tooltip для текста заголовка.
 * @returns VNode th заголовка с сортировкой.
 */
const renderMetalloworkingSortHeader = (
  data: ITableHeaderRenderData<tablesEnumConfig>,
  label: string,
  dataTestId: string,
  dataTourId: string,
  sortType: TOrderedCalculatedCreatedAndNeedTimeSortField,
  withTooltip = true
): VNodeChild =>
  h(
    TableThSort,

    {
      modelValue: state.sortThColumns[sortType].sortDesc,
      disabled: props.isLoading || props.isPaginating,
      class: [
        'metalloworking-table__th',
        thClassByKey[data.key],
        {
          'metalloworking-table__th_selected': data.selected
        }
      ],
      'data-testid': dataTestId,
      'data-tour-id': dataTourId,
      'onUpdate:modelValue': (value: boolean | undefined) => {
        // Синхронизируем направление сортировки с v-model TableThSort.
        state.sortThColumns[sortType].sortDesc = value;
      },
      onUnmountChange: () => handleChangeThSort(sortType)
    },
    {
      default: () =>
        renderMetalloworkingHeaderLabel(label, dataTestId, withTooltip)
    }
  );

/**
 * Останавливает всплытие клика и выполняет переданный обработчик.
 */
const stopClick = (event: MouseEvent, callback: () => void): void => {
  // Строка выбирается по клику, поэтому интерактивные ячейки глушат событие.
  event.stopPropagation();
  callback();
};

/**
 * Рендерит простую текстовую ячейку таблицы.
 * @param className - CSS-классы ячейки.
 * @param dataTestId - Идентификатор для тестов.
 * @param value - Значение для отображения.
 * @returns VNode ячейки таблицы.
 */
const renderSimpleCell = (
  className: string | string[],
  dataTestId: string,
  value: string | number
): VNodeChild =>
  h(
    TableTd,
    {
      class: className,
      'data-testid': dataTestId
    },
    {
      default: () => value
    }
  );

/**
 * Рендерит простую текстовую ячейку таблицы с директивой цветовой подсветки числа.
 * @param className - CSS-классы ячейки.
 * @param dataTestId - Идентификатор для тестов.
 * @param value - Значение для отображения и проверки знака.
 * @param isPositiveColored - Нужно ли подсвечивать неотрицательные значения зеленым.
 * @returns VNode ячейки таблицы с директивой.
 */
const renderSimpleCellWithNumberDirective = (
  className: string | string[],
  dataTestId: string,
  value: string | number,
  isPositiveColored = false
): VNodeChild =>
  // Передаем в директиву отображаемое значение, чтобы цвет совпадал с текстом ячейки.
  withDirectives(renderSimpleCell(className, dataTestId, value), [
    [
      vNumberColored,
      value,
      undefined,
      {
        isPositive: isPositiveColored
      }
    ]
  ]);

/**
 * Рендерит ячейку с изображением детали.
 */
const renderImageCell = (data: MetalloworkingTableRenderData) =>
  h(
    TableTd,
    {
      class: 'metalloworking-table__td center',
      'data-testid': `${props.dataTestid}-Row${data.idx}-Image`
    },
    {
      default: () =>
        h(TableImage, {
          class: 'metalloworking-table__image',
          avaAlt: data.item.name,
          avaPath: data.item.image,
          'data-testid': `${props.dataTestid}-Row${data.idx}-Image-Image`
        })
    }
  );

/**
 * Рендерит кликабельную ячейку наименования.
 */
const renderNameCell = (data: MetalloworkingTableRenderData) =>
  withDirectives(
    h(
      TableTd,
      {
        class: 'metalloworking-table__td metalloworking-table__td_name',
        'data-testid': `${props.dataTestid}-Row${data.idx}-Name`,
        onClick: (event: MouseEvent) =>
          stopClick(event, () => handleClickName(data.item.entityId))
      },
      {
        default: () =>
          h(
            TableNameCell,
            {
              attention: data.item.attention,
              dataTestid: `${props.dataTestid}-Row${data.idx}-Name-TableNameCell`,
              description: data.item.description,
              discontinued: data.item.discontinued,
              footerDataTestid: `${props.dataTestid}-Row${data.idx}-Name-Footer`,
              isShowReadness: true,
              isOrderedByStockOrder: data.item.isOrderedByStockOrder,
              operations: data.item.operations,
              onUnmountClickOperation: () => handleClickOperation(data.item),
              readness: data.item.readness
            },
            {
              default: () => data.item.name
            }
          )
      }
    ),
    [[vPermissionDisabled, DETALS_VIEW_PERMISSION]]
  );

const renderRequiredTimeCell = (data: MetalloworkingTableRenderData) =>
  h(
    TableTd,
    {
      class: [
        'metalloworking-table__td center',
        {
          link: data.item.calculatedCreateTime
        }
      ],
      'data-testid': `${props.dataTestid}-Row${data.idx}-CalculatedCreateTime`,
      onClick: (event: MouseEvent) =>
        stopClick(event, () => handleClickOnRequiredTime(data.item))
    },
    {
      default: () =>
        data.item.calculatedCreateTime
          ? getLocalDateAndTime(data.item.calculatedCreateTime, true)
          : '-'
    }
  );

/**
 * Рендерит расчетную дату изготовления с иконкой отсутствующего времени.
 */
const renderCalculatedTimeCell = (data: MetalloworkingTableRenderData) =>
  h(
    TableTd,
    {
      class: [
        'metalloworking-table__td  center',
        getAlertDateClass(
          data.item.calculateNeedsTime,
          data.item.calculatedCreateTime
        ),
        {
          color_red: getAlertIsNotExistMainTime(data.item?.operationsArr)
        }
      ],
      'data-testid': `${props.dataTestid}-Row${data.idx}-CalculateNeedsTime`
    },
    {
      default: () => [
        data.item.calculateNeedsTime
          ? getLocalDateAndTime(data.item.calculateNeedsTime, true)
          : '-',
        getAlertIsNotExistMainTime(data.item?.operationsArr)
          ? h(TableIsNotExistTimeIcon, {
              class:
                'metalloworking-table__icon metalloworking-table__icon_not-exist'
            })
          : ''
      ]
    }
  );

/**
 * Рендерит ячейку параметров заготовки.
 */
const renderWorkpieceParametersCell = (data: MetalloworkingTableRenderData) =>
  h(
    TableTd,
    {
      class: 'metalloworking-table__td center',
      'data-testid': `${props.dataTestid}-Row${data.idx}-WorkpieceParameters`
    },
    {
      default: () =>
        h(TableZag, {
          characteristics: data.item.workpieceParameters
        })
    }
  );

/**
 * Формирует видимые колонки с метаданными заголовков и рендерами ячеек.
 */
const visibleItems = computed<MetalloworkingColumn[]>(() => {
  const items: MetalloworkingColumn[] = [];

  for (const item of visibleColumns.value) {
    // Конфиг таблицы задает порядок и состав пользовательских колонок.
    switch (item) {
      case tablesEnumConfig.number:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              '№',
              `${props.dataTestid}-HeadRow-Number`,
              'MetalloworkingTable-HeadRow-Number',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Number`,
          dataTourId: 'MetalloworkingTable-HeadRow-Number',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-Number`,
              data.idx + 1
            )
        });
        break;

      case tablesEnumConfig.image:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Изображение',
              `${props.dataTestid}-HeadRow-Image`,
              'MetalloworkingTable-HeadRow-Image',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Image`,
          dataTourId: 'MetalloworkingTable-HeadRow-Image',
          render: renderImageCell
        });
        break;

      case tablesEnumConfig.designation:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Обозначение',
              `${props.dataTestid}-HeadRow-Designation`,
              'MetalloworkingTable-HeadRow-Designation',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Designation`,
          dataTourId: 'MetalloworkingTable-HeadRow-Designation',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              [
                'metalloworking-table__td',
                {
                  color_red: !data?.item?.shipment
                }
              ],
              `${props.dataTestid}-Row${data.idx}-Designation`,
              data.item.designation
            )
        });
        break;

      case tablesEnumConfig.name:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Наименование',
              `${props.dataTestid}-HeadRow-Name`,
              'MetalloworkingTable-HeadRow-Name',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Name`,
          dataTourId: 'MetalloworkingTable-HeadRow-Name',
          render: renderNameCell
        });
        break;

      case tablesEnumConfig.calculatedCreateTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingSortHeader(
              data,
              'Требуемое время готовности',
              `${props.dataTestid}-HeadRow-calculatedCreateTime`,
              'MetalloworkingTable-HeadRow-calculatedCreateTime',
              ProductionPlanSortField.calculatedCreateTime,
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-calculatedCreateTime`,
          dataTourId: 'MetalloworkingTable-HeadRow-calculatedCreateTime',
          render: renderRequiredTimeCell
        });
        break;

      case tablesEnumConfig.calculateNeedsTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingSortHeader(
              data,
              'Расчётная дата изготовления',
              `${props.dataTestid}-HeadRow-calculateNeedsTime`,
              'MetalloworkingTable-HeadRow-calculateNeedsTime',
              ProductionPlanSortField.calculateNeedsTime,
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-calculateNeedsTime`,
          dataTourId: 'MetalloworkingTable-HeadRow-calculateNeedsTime',
          render: renderCalculatedTimeCell
        });
        break;

      case tablesEnumConfig.orderedByProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingSortHeader(
              data,
              'Заказано по ПЗ',
              `${props.dataTestid}-HeadRow-OrderedByProduction`,
              'MetalloworkingTable-HeadRow-OrderedByProduction',
              ProductionPlanSortField.orderedByProduction,
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-OrderedByProduction`,
          dataTourId: 'MetalloworkingTable-HeadRow-OrderedByProduction',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-OrderedByProduction`,
              data.item.orderedByProduction
            )
        });
        break;

      case tablesEnumConfig.ordered:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Заказано на складе',
              `${props.dataTestid}-HeadRow-Ordered`,
              'MetalloworkingTable-HeadRow-Ordered',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Ordered`,
          dataTourId: 'MetalloworkingTable-HeadRow-Ordered',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-Ordered`,
              data.item.ordered
            )
        });
        break;

      case tablesEnumConfig.productionDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingSortHeader(
              data,
              'Просрочка изготовления, ч',
              `${props.dataTestid}-HeadRow-ProductionDelay`,
              'MetalloworkingTable-HeadRow-ProductionDelay',
              ProductionPlanSortField.productionDelay,
              false
            ),
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCellWithNumberDirective(
              'metalloworking-table__td  center',
              `${props.dataTestid}-Row${data.idx}-ProductionDelay`,
              getTimeHoursFromMinutes(data.item.productionDelay),
              true
            )
        });
        break;

      case tablesEnumConfig.startTime:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Начало работ',
              `${props.dataTestid}-HeadRow-StartTime`,
              'MetalloworkingTable-HeadRow-StartTime',
              false
            ),
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              `metalloworking-table__td center ${typeof data.item.workStartReadinessDelay === 'number' && data.item.workStartReadinessDelay < 0 ? 'color_red' : ''}`,
              `${props.dataTestid}-Row${data.idx}-StartTime`,
              getLocalDateAndTime(data.item.startTime || undefined, true)
            )
        });
        break;

      case tablesEnumConfig.workStartReadinessDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Просрочка готовности начала работ, ч',
              `${props.dataTestid}-HeadRow-WorkStartReadinessDelay`,
              'MetalloworkingTable-HeadRow-WorkStartReadinessDelay',
              false
            ),
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCellWithNumberDirective(
              'metalloworking-table__td  center',
              `${props.dataTestid}-Row${data.idx}-WorkStartReadinessDelay`,
              typeof data.item.workStartReadinessDelay === 'number'
                ? getTimeHoursFromMinutes(data.item.workStartReadinessDelay)
                : '-',
              true
            )
        });
        break;

      case tablesEnumConfig.calculatedStartTimeDelay:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingSortHeader(
              data,
              'Просрочка расчётного начала работ, ч',
              `${props.dataTestid}-HeadRow-CalculatedStartTimeDelay`,
              'MetalloworkingTable-HeadRow-CalculatedStartTimeDelay',
              ProductionPlanSortField.calculatedStartTimeDelay,
              false
            ),
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCellWithNumberDirective(
              'metalloworking-table__td  center',
              `${props.dataTestid}-Row${data.idx}-CalculatedStartTimeDelay`,
              typeof data.item.calculatedStartTimeDelay === 'number'
                ? getTimeHoursFromMinutes(data.item.calculatedStartTimeDelay)
                : '-',
              true
            )
        });
        break;

      case tablesEnumConfig.workpieceParameters:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Параметры заготовки',
              `${props.dataTestid}-HeadRow-Workpieces`,
              'MetalloworkingTable-HeadRow-Workpieces',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Workpieces`,
          dataTourId: 'MetalloworkingTable-HeadRow-Workpieces',
          render: renderWorkpieceParametersCell
        });
        break;

      case tablesEnumConfig.material:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Материал',
              `${props.dataTestid}-HeadRow-Material`,
              'MetalloworkingTable-HeadRow-Material',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Material`,
          dataTourId: 'MetalloworkingTable-HeadRow-Material',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-Material`,
              data.item.material
            )
        });
        break;
      case tablesEnumConfig.timeToProduction:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Время на изготовление, ч/мин',
              `${props.dataTestid}-HeadRow-Time`,
              'MetalloworkingTable-HeadRow-Time',
              true
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Time`,
          dataTourId: 'MetalloworkingTable-HeadRow-Time',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-TimeToProduction`,
              data.item.timeToProduction
            )
        });
        break;

      case tablesEnumConfig.waste:
        items.push({
          key: item,
          headerLabel: data =>
            renderMetalloworkingHeader(
              data,
              'Отходы (стружка), кг',
              `${props.dataTestid}-HeadRow-Waste`,
              'MetalloworkingTable-HeadRow-Waste',
              false
            ),
          dataTestId: `${props.dataTestid}-HeadRow-Waste`,
          dataTourId: 'MetalloworkingTable-HeadRow-Waste',
          render: (data: MetalloworkingTableRenderData) =>
            renderSimpleCell(
              'metalloworking-table__td center',
              `${props.dataTestid}-Row${data.idx}-Waste`,
              data.item.waste
            )
        });
        break;

      default:
        break;
    }
  }

  return items;
});

/**
 * Возвращает позицию колонки из переданного массива сортировки.
 */
const getSortIndex = (key: tablesEnumConfig): number => {
  const index = props.sortArr?.indexOf(key) ?? -1;

  // Неизвестные ключи оставляем после сохраненного порядка.
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
};

const unmountSearch = (value: string): void => {
  emit('unmount-search', String(value));
};

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

const unmountCloseModal = (): void => {
  state.isShowOrders = false;
  state.isShowDetal = false;
  state.isShowOperations = false;
  state.isShowDescription = false;
  state.isShowBelongin = false;
  state.isShowDocument = false;
  state.selectedDetalId = null;
  state.selectNeedShipmentDetalId = null;
  state.selectedDetal = null;
  state.selectDescription = '';
  state.selectedMetalloworkingId = null;
  state.selectedDocuments = [];
};

watch(
  () => props.items,
  () => {
    init();
  },
  {
    deep: true
  }
);

watch(
  () => props.searchValue,
  () => {
    // Синхронизируем поле поиска с сохраненным значением из родительского state/query.
    state.searchValue = props.searchValue || '';
  }
);

watch(
  visibleColumns,
  () => {
    const checkedColumns: [tablesEnumConfig, ProductionPlanSortField][] = [
      [
        tablesEnumConfig.calculateNeedsTime,
        ProductionPlanSortField.calculateNeedsTime
      ],
      [
        tablesEnumConfig.calculatedCreateTime,
        ProductionPlanSortField.calculatedCreateTime
      ],
      [
        tablesEnumConfig.orderedByProduction,
        ProductionPlanSortField.orderedByProduction
      ],
      [
        tablesEnumConfig.productionDelay,
        ProductionPlanSortField.productionDelay
      ],
      [
        tablesEnumConfig.calculatedStartTimeDelay,
        ProductionPlanSortField.calculatedStartTimeDelay
      ]
    ];

    for (const [column, sortType] of checkedColumns) {
      if (!visibleColumns.value.includes(column)) {
        const sortItem = state.sortThColumns[sortType];

        if (sortItem && sortItem.sortDesc !== undefined) {
          sortItem.sortDesc = undefined;
        }
      }
    }
  },
  {
    deep: true
  }
);

const handleClickName = (detalId: number): void => {
  if (!permissionsStore.canRequirement(DETALS_VIEW_PERMISSION)) return;

  state.selectedDetalId = detalId;
  state.isShowDetal = true;
};

const handleTotalSelect = (isSelected: boolean): void => {
  state.isTotalSelect = isSelected;

  state.items = state.items.map(item => ({ ...item, isSelected }));
  emit('unmount-select', selectedIds.value);
};

/**
 * Обрабатывает событие выбора элемента
 * @param item
 * @param isSeleced
 */
const handleSelect = (
  item: IMetalloworkingTableItemWithActions,
  isSeleced: boolean
): void => {
  item.isSelected = isSeleced;

  checkAndSetTotalSelect();

  emit('unmount-select', selectedIds.value);
};

/**
 * Возвращает активные колонки сортировки с внутренним приоритетом.
 * @returns Активные колонки сортировки.
 */
const getActiveSortColumns =
  (): ITableSortThItemWithNumber<TOrderedCalculatedCreatedAndNeedTimeSortField>[] => {
    // Приоритет нужен только активным сортировкам.
    return Object.values(state.sortThColumns).filter(item =>
      isSortDescActive(item.sortDesc)
    );
  };

/**
 * Возвращает следующий номер приоритета сортировки.
 * @returns Следующий номер приоритета.
 */
const getNextSortNumber = (): number => {
  // Максимальный номер среди активных колонок становится базой для следующей.
  const maxNumber = Math.max(
    0,
    ...getActiveSortColumns().map(item => item.number)
  );

  // Новый приоритет всегда идет после уже активных сортировок.
  return maxNumber + 1;
};

/**
 * Сжимает номера активных сортировок без пропусков.
 */
const normalizeSortNumbers = (): void => {
  const activeSortColumns = getActiveSortColumns().sort(
    (firstItem, secondItem) => {
      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const firstNumber =
        firstItem.number === 0 ? Number.MAX_SAFE_INTEGER : firstItem.number;

      // Нулевой номер считаем отсутствующим приоритетом и переносим в конец.
      const secondNumber =
        secondItem.number === 0 ? Number.MAX_SAFE_INTEGER : secondItem.number;

      // Сортируем по текущему внутреннему приоритету.
      return firstNumber - secondNumber;
    }
  );

  activeSortColumns.forEach((item, index) => {
    // После нормализации приоритеты идут подряд с единицы.
    item.number = index + 1;
  });
};

/**
 * Возвращает активные сортировки для внешнего события без внутреннего number.
 * @returns Отсортированные данные сортировки для emit.
 */
const getSortItemsForEmit =
  (): ITableSortThItem<TOrderedCalculatedCreatedAndNeedTimeSortField>[] => {
    // Внешний контракт не должен получать внутренний number.
    return getActiveSortColumns()
      .sort((firstItem, secondItem) => firstItem.number - secondItem.number)
      .map(item => ({
        sortField: item.sortField,
        sortDesc: item.sortDesc
      }));
  };

/**
 * Обрабатывает изменение направления сортировки и пересчитывает приоритеты.
 * @param sortType - Поле сортировки.
 * @param value - Новое направление сортировки из TableThSort.
 */
const handleChangeThSort = (
  sortType: TOrderedCalculatedCreatedAndNeedTimeSortField
): void => {
  const sortColumn = state.sortThColumns[sortType];

  if (isSortDescActive(sortColumn.sortDesc) && sortColumn.number === 0) {
    // Новая активная сортировка получает следующий приоритет.
    sortColumn.number = getNextSortNumber();
  }

  if (!isSortDescActive(sortColumn.sortDesc)) {
    // Сброшенная сортировка больше не участвует в приоритетах.
    sortColumn.number = 0;
  }

  // Убираем пропуски в номерах после возможного сброса.
  normalizeSortNumbers();

  // Наружу отправляем только активные сортировки в порядке приоритета.
  emit('unmount-sort', getSortItemsForEmit());
};

const handleClickOperation = (
  item: IMetalloworkingTableItemWithActions
): void => {
  if (item.operations === 0)
    return showMessage('', 'Нет технологических операций', 'w');
  state.selectedMetalloworkingId = item.id;
  state.isShowOperations = true;
};

/**
 * Открывает список заказов по требуемой дате детали.
 * @param item - Строка металлообработки.
 */
const handleClickOnRequiredTime = (
  item: IMetalloworkingTableItemWithActions
): void => {
  // Без расчетной даты список заказов не открываем.
  if (!item.calculatedCreateTime) return;

  // ModalShipmentsToIzed ожидает идентификатор детали.
  state.selectedDetalId = item.entityId;
  state.isShowOrders = true;
};

const checkAndSetTotalSelect = (): void => {
  let isSelect = state.items.length === 0 ? false : true;

  if (isSelect) isSelect = state.items.every(item => item.isSelected);

  state.isTotalSelect = isSelect;
};

const init = (): void => {
  const oldSelectedIds: number[] = JSON.parse(
    JSON.stringify(selectedIds.value)
  );

  state.items = getItemsWithActions(props.items);

  if (oldSelectedIds.length) {
    state.items = state.items.map(item => ({
      ...item,
      isSelected: oldSelectedIds.includes(item.id)
    }));
  }

  checkAndSetTotalSelect();
};

/**
 * Вовзращает массив с дополнительными полями для взаимодействия в таблице
 * @param items
 */
const getItemsWithActions = (
  items: IMetalloworkingExtensionTableItem[]
): IMetalloworkingTableItemWithActions[] =>
  items.map(item => {
    return {
      ...item,
      isSelected: false,
      popovers: [
        {
          value: 'Список заказов',
          permission: ORDERS_LIST_VIEW_POLICY,
          function: () => {
            state.selectedDetalId = item.entityId;
            state.isShowOrders = true;
          }
        },

        {
          value: 'Документы',
          function: async () => {
            try {
              const detal = await detalStore.getOneDetal({
                id: item.entityId,
                modelsInclude: [ModuleInclude.document]
              });

              state.selectedDocuments = detal.documents;
              state.isShowDocument = true;
            } catch (error) {
              console.error(error);
            }
          }
        },

        {
          value: 'Примечание',
          function: () => {
            state.selectDescription = item.description;
            state.isShowDescription = true;
          }
        },

        {
          value: 'Принадлежность',
          function: () => (state.selectNeedShipmentDetalId = item.entityId)
        }
      ]
    };
  });

onMounted(() => {
  init();
});
</script>

<style scoped>
.metalloworking-table {
  width: 100%;
  --table-name-cell-min-height: 76px;
}
th.metalloworking-table__th {
  --th-horizontal-padding: 3px;
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}
.metalloworking-table__th_checkbox {
  width: 26px;
}

.metalloworking-table__th_popover {
  width: 28px;
}

.metalloworking-table__th_number {
  width: 45px;
}

.metalloworking-table__th_image {
  width: 95px;
}

.metalloworking-table__th_designation {
  width: 140px;
}

.metalloworking-table__th_name {
  width: 180px;
}

.metalloworking-table__th_start-time {
  width: 90px;
}

.metalloworking-table__th_ordered-by-production,
.metalloworking-table__th_data-urgency,
.metalloworking-table__th_operation {
  width: 100px;
}

.metalloworking-table__th_calculate-needs-time {
  width: 110px;
}

.metalloworking-table__th_production-delay {
  width: 100px;
}

.metalloworking-table__th_workpieces {
  width: 130px;
}

.metalloworking-table__th_material,
.metalloworking-table__th_waste,
.metalloworking-table__th_calculated-create-time,
.metalloworking-table__th_orderd {
  width: 100px;
}

th.metalloworking-table__th_time {
  width: 80px;
}

.metalloworking-table__th_readness {
  width: 80px;
}

th.metalloworking-table__th_selected {
  background-color: var(--table-surface-accent);
}

.metalloworking-table__wrapper {
  display: flex;
  justify-content: center;
}

.metalloworking-table .metalloworking-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.metalloworking-table__search {
  max-width: 580px;
}

.metalloworking-table__td {
  position: relative;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.metalloworking-table__image {
  --width: 85px;
  --height: 76px;
  border-radius: 5px;
}

.metalloworking-table__skeleton {
  min-height: 20px;
  width: 100%;
}

.metalloworking-table__skeleton_image {
  height: 76px;
  margin: 0 auto;
  width: 85px;
}

.metalloworking-table__icon_not-exist {
  color: var(--text-primary);
  position: absolute;
  right: 8px;
  bottom: 8px;
}
</style>
