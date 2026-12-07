<template>
  <ModalRight
    v-bind="props"
    class="modal-deep-deficit-for-object"
    data-tour-id="ModalDeepDeficitForObject-Main"
    width="1545px"
    :loader="state.loader"
    :open="props.open && canViewDeficit"
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-support="startThisTour"
    @unmount-unmounted="$emit('unmount-unmounted')"
  >
    <template #title> Полный дефицит на комплектацию </template>

    <template #default>
      <div
        id="modal-deep-deficit-for-object-content"
        class="modal-deep-deficit-for-object__content"
      >
        <div class="modal-deep-deficit-for-object__row">
          <DeficitObjectTable
            class="modal-deep-deficit-for-object__table modal-deep-deficit-for-object__object-table"
            data-tour-prefix="ModalDeepDeficitForObject"
            :data-testid="`${props.dataTestid}-Content-DeficitObjectTable`"
            :is-error-fetch="
              state.isOrdersFetchError || state.isComplectationFetchError
            "
            :item="state.izd"
            :selected-columns="selectedExcelColumns"
            @unmount-refresh="init"
          />

          <TableAssemblyOrdes
            class="modal-deep-deficit-for-object__info"
            data-tour-prefix="ModalDeepDeficitForObject"
            :is-fetch-error="state.isOrdersFetchError"
            :selected-columns="selectedExcelColumns"
            :shipemnt-orders="stateOrders.shipmentOrders"
            :storage-orders="stateOrders.storageOrders"
            :total-shipment-count="stateOrders.allKolvoLeftToDo"
            :total-storage-count="stateOrders.allKolvoSclad"
            @unmount-refresh="refreshOrders"
          />
        </div>

        <div class="modal-deep-deficit-for-object__complectation-content">
          <div class="modal-deep-deficit-for-object__complectation-info">
            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит сборок=(Свободное кол-во+Собранные наборы)-Потребность
            </div>

            <div class="modal-deep-deficit-for-object__label">
              <span class="modal-deep-deficit-for-object__attention">*</span
              >Дефицит деталей и материалов=(Свободное кол-во+Собранные
              наборы*кол-во на ед.)-Потребность
            </div>
          </div>

          <Accordion
            class="modal-deep-deficit-for-object__accordion"
            title="Комплектация"
            open
            :type="AccordionTypeEnum.minor"
          >
            <DeficitComplectationTable
              ref="tableComplectation"
              class="modal-deep-deficit-for-object__table"
              data-tour-prefix="ModalDeepDeficitForObject"
              is-full
              is-select
              :is-fetch-error="state.isComplectationFetchError"
              :items="stateComplectation.complectations"
              :selected-columns="selectedExcelColumns"
              @unmount-refresh="refreshComplectations"
              @unmount-select="unmountSelectComplectation"
            />
          </Accordion>
        </div>
      </div>
    </template>

    <template #bottom>
      <div
        class="modal-deep-deficit-for-object__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <div
          aria-label="Действия с окном"
          class="modal-deep-deficit-for-object__actions"
          role="group"
        >
          <YButton
            class="modal-deep-deficit-for-object__button"
            data-tour-id="ModalDeepDeficitForObject-CloseButton"
            size="medium"
            type="outline"
            :data-testid="`${props.dataTestid}-ButtonClose`"
            @click="$emit('unmount-close')"
          >
            Закрыть
          </YButton>

          <YButton
            class="modal-deep-deficit-for-object__button"
            data-tour-id="ModalDeepDeficitForObject-RefreshButton"
            size="medium"
            type="primary"
            autofocus
            @click="handleRefresh"
          >
            Обновить
          </YButton>
        </div>

        <div
          aria-label="Печать и экспорт"
          class="modal-deep-deficit-for-object__exports"
          role="group"
        >
          <HtmlTablePrintControl
            button-size="medium"
            class="modal-deep-deficit-for-object__button"
            data-tour-id="ModalDeepDeficitForObject-PrintPageButton"
            selection-key="components/Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject:print:2"
            type="outline"
            right-modal
            :column-definitions="excelColumnDefinitions"
            :disabled="excelDisabled"
            :print-action="handlePrintModal"
            :print-target="
              hasSelectedItems
                ? '.modal-deep-deficit-for-object__complectation-content'
                : '#modal-deep-deficit-for-object-content'
            "
          />

          <TableExcelExportControl
            v-if="props.open"
            button-label="Экспорт в EXCEL"
            button-size="medium"
            button-type="outline"
            data-tour-id="ModalDeepDeficitForObject-PageExcelExport"
            disabled-reason="Сначала загрузите таблицы дефицита"
            selection-key="components/Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject:excel:2"
            right-modal
            :column-definitions="excelColumnDefinitions"
            :create-request="createExcelRequest"
            :data-testid="`${props.dataTestid}-PrintPageButton-ExcelExport`"
            :disabled="excelDisabled"
            @selection-change="selectedExcelColumns = $event"
          />
        </div>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import useAssemblyOrders from '@/components/Assembly/extenstions/use-assembly-orders';
import TableAssemblyOrdes from '@/components/Assembly/TableAssemblyOrders.vue';
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import {
  IActualShipmentSource,
  IDeepDeficitForObjectProps,
  IDeficitComplectationArrItems,
  IDeficitObjectItem
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import { modalDeepDeficitForObjectTour } from '@/components/Sclad/Complect/ModalsDeficit/modal-deep-deficit-for-object.tour';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { useTour } from '@/extensions/use-tour';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { isAbortError, showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { isClientError } from '@pksep/reqi';
import { IzdType, ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  type CreateAssemblyDeficitExcelExport,
  CreateAssemblyDeficitExcelExportSchema,
  ExcelExportReportType,
  getDeficitModalExcelColumnDefinitions,
  DeficitComplectationGroups
} from '@pksep/zod-shared';
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { usePermissionsStore } from '@/stores/permissions';
import { getDeficitViewPermission } from '@/utils/permissions/permission-policies';

defineOptions({
  name: 'ModalDeepDeficitForObject'
});

const { setOrders, state: stateOrders, resetOrders } = useAssemblyOrders();
const {
  setDeepComplectations,
  state: stateComplectation,
  resetComplectations
} = useDeficitComplectation();

const props = withDefaults(defineProps<IDeepDeficitForObjectProps>(), {
  dataTestid: 'ModalDeepDeficitForObject'
});
const permissionsStore = usePermissionsStore();
/** Полный дефицит наследует разрешение типа исходной сущности. */
const canViewDeficit = computed(
  () =>
    Boolean(props.assembly) &&
    permissionsStore.canRequirement(
      getDeficitViewPermission(
        props.assembly.product ? IzdType.product : IzdType.cbed
      )
    )
);

defineEmits<IYModalEmit>();
const { startThisTour } = useTour(
  'modal-deep-deficit-for-object',
  modalDeepDeficitForObjectTour
);

const state = reactive<{
  assembly: ModelAssemble | null;
  loader: boolean;
  izd: IDeficitObjectItem | null;
  selectedItems: IDeficitComplectationArrItems<number>[] | null;
  isOrdersFetchError: boolean;
  isComplectationFetchError: boolean;
}>({
  assembly: null,
  loader: false,
  izd: null,
  selectedItems: [],
  isOrdersFetchError: false,
  isComplectationFetchError: false
});

/** Единый признак определяет состав печати, Excel и доступных столбцов. */
const hasSelectedItems = computed<boolean>(() =>
  Boolean(state.selectedItems?.some(group => group.items?.length))
);

const tableComplectationRef = useTemplateRef('tableComplectation');

/** Сбрасывает выбор вместе с таблицей, которую loader удаляет при обновлении. */
watch(tableComplectationRef, (table): void => {
  // Новый экземпляр таблицы создаётся без отметок; старые ID больше не выбраны.
  if (!table) state.selectedItems = [];
});

const unmountSelectComplectation = (
  items: IDeficitComplectationArrItems<number>[]
) => {
  state.selectedItems = reactive(items);
};

/**
 * Обрабатывае клик по кнопке обновить
 *
 * Обновляет данные
 */
const handleRefresh = async (): Promise<void> => {
  // Повторяем все запросы без очистки уже отображаемых строк.
  await init();
};

/**
 * Печатает выбранные позиции либо прежнее представление всего окна.
 */
const handlePrintModal = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  // Для отмеченных строк используем прежнюю фильтрацию копии комплектации.
  if (hasSelectedItems.value) {
    await handlePrintComplectation(columnSelection);

    return;
  }

  await printTableSafely({
    columnSelection,
    printable: 'modal-deep-deficit-for-object-content',
    type: 'html',
    maxWidth: 2163,
    documentTitle: 'Полный дефицит на комплектацию',
    targetStyles: ['*'],
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
        }
        body {
          zoom: 0.7;
        }
      }
    `
  });
};

/**
 * Печатает только выбранные пользователем позиции комплектации.
 */
const handlePrintComplectation = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  if (!tableComplectationRef.value || !state.selectedItems) return;

  const cloneTable = tableComplectationRef.value.$el.cloneNode(true);
  const selectedIds = state.selectedItems.flatMap(items =>
    items.items.map(id => `${items.label}-${id}`)
  );
  const tableBody = cloneTable.querySelector('tbody');

  if (!tableBody) return;

  const rows: HTMLTableRowElement[] = tableBody.querySelectorAll(
    '.deficit-complectation-table__row_item'
  );

  rows.forEach(row => {
    if (!selectedIds.includes(row.id)) row.remove();
  });

  const categoryRows: HTMLTableRowElement[] = tableBody.querySelectorAll(
    '.deficit-complectation-table__row_title'
  );

  for (const row of categoryRows) {
    const selectedCategory = state.selectedItems.find(
      items => items.label === row.id
    );

    if (!selectedCategory?.items.length) row.remove();
  }

  await printTableSafely({
    columnSelection,
    printable: cloneTable,
    type: 'html',
    documentTitle: 'Полный дефицит на комплектацию',
    style: `
      @page {
        size: A4 landscape !important;
        margin: 10mm;
      }

      @media print {
        .no-print {
          display: none !important;
        }

        table {
          max-width: 100% !important;
        }

        body {
          padding: 2px !important;
          zoom: 0.5 !important;
        }
      }
    `
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
// При выделении доступны только столбцы комплектации, как в прежнем экспорте выбранных.
const excelColumnDefinitions = computed(() =>
  getDeficitModalExcelColumnDefinitions(true, hasSelectedItems.value)
);
const excelDisabled = computed(
  () =>
    state.loader ||
    state.isOrdersFetchError ||
    state.isComplectationFetchError ||
    !state.assembly?.id
);

/** Передаёт выбор позиций штатному серверному отчёту без изменения расчётов. */
const createExcelRequest = (
  columns: string[]
): CreateAssemblyDeficitExcelExport => {
  // Отсутствие selectedItems сохраняет прежний экспорт полного окна.
  return CreateAssemblyDeficitExcelExportSchema.parse({
    reportType: ExcelExportReportType.assemblyDeficit,
    columns,
    filters: {
      assemblyId: state.assembly?.id,
      deep: true,
      ...(hasSelectedItems.value
        ? {
            selectedItems: Object.entries(DeficitComplectationGroups).map(
              ([type, label]) => ({
                type,
                ids:
                  state.selectedItems?.find(group => group.label === label)
                    ?.items || []
              })
            )
          }
        : {})
    }
  });
};

/**
 * Получает, форматирует и устанавливает изделие
 */
const setIzd = (): void => {
  if (!state.assembly) return;

  const assembly = state.assembly;
  const cbed = assembly.cbed;

  // получаем даты
  const dateShipment = getLocalDate(assembly?.shipment?.date_shipments, '-');

  // получаем тип
  const type: IzdType = assembly.product ? IzdType.product : IzdType.cbed;

  state.izd = {
    assemblyId: assembly.id,
    completedKits: assembly.collected,
    dateShipment,
    designation: cbed.designation,
    actualShipmentId:
      (cbed as IActualShipmentSource).actual_shipment_id ?? null,
    id: cbed.id,
    name: cbed.name,
    image: cbed.ava_path,
    // Передаём число операций выбранной сборки, включая ноль без техпроцесса.
    operations: cbed.techProcesses?.operations?.length ?? 0,
    isOrderedByStockOrder: Boolean(
      cbed?.isOrderedByStockOrder ??
        assembly.product?.isOrderedByStockOrder ??
        assembly.isOrderedByStockOrder
    ),
    ordered: moreMinusNum(assembly.kolvo_shipments - assembly.kolvo_create),
    requiredKits: moreMinusNum(
      state.assembly?.kolvo_shipments -
        state.assembly?.kolvo_create -
        state.assembly?.collected
    ),
    type,
    attention: cbed.attention,
    discontinued: cbed.discontinued,
    description: cbed.description
  };
};

/**
 * Загружает данные таблицы заказов и сохраняет предыдущие строки при ошибке.
 */
const loadOrders = async (): Promise<boolean> => {
  // Не выполняем запросы без текущей сборки.
  if (!state.assembly) return false;

  // Сохраняем все данные composable, которые изменяются цепочкой запросов.
  const snapshot = {
    shipmentOrders: stateOrders.shipmentOrders,
    storageOrders: stateOrders.storageOrders,
    assemble: stateOrders.assemble,
    shipmentsList: stateOrders.shipmentsList,
    allKolvoSclad: stateOrders.allKolvoSclad,
    allKolvoLeftToDo: stateOrders.allKolvoLeftToDo
  };

  // Сбрасываем ошибку только таблицы заказов перед повторной загрузкой.
  state.isOrdersFetchError = false;

  try {
    // Очищаем рабочие данные, пока общий loader скрывает содержимое модалки.
    resetOrders();

    // Повторяем исходную цепочку запросов с актуальной сборкой.
    await setOrders(state.assembly);
    return true;
  } catch (error) {
    // Восстанавливаем предыдущие строки и итоговые значения после ошибки.
    stateOrders.shipmentOrders = snapshot.shipmentOrders;
    stateOrders.storageOrders = snapshot.storageOrders;
    stateOrders.assemble = snapshot.assemble;
    stateOrders.shipmentsList = snapshot.shipmentsList;
    stateOrders.allKolvoSclad = snapshot.allKolvoSclad;
    stateOrders.allKolvoLeftToDo = snapshot.allKolvoLeftToDo;

    // Отмененный запрос не отображаем как ошибку загрузки.
    if (isAbortError(error)) return false;

    // Устанавливаем ошибку только для таблицы заказов.
    state.isOrdersFetchError = true;

    if (isClientError(error)) {
      // Показываем полученное от сервера сообщение через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  }
};

/**
 * Загружает таблицу полной комплектации и сохраняет строки при ошибке.
 */
const loadDeepComplectations = async (): Promise<boolean> => {
  // Не выполняем запросы без текущей сборки.
  if (!state.assembly) return false;

  // Сохраняем состояние комплектации до начала повторной загрузки.
  const snapshot = {
    assembly: stateComplectation.assembly,
    complectations: stateComplectation.complectations,
    leftToDo: stateComplectation.leftToDo
  };

  // Сбрасываем ошибку только таблицы комплектации.
  state.isComplectationFetchError = false;

  try {
    // Очищаем рабочий массив, пока общий loader скрывает содержимое модалки.
    resetComplectations();

    // Повторяем исходную цепочку запросов полной комплектации.
    await setDeepComplectations(state.assembly);
    return true;
  } catch (error) {
    // Восстанавливаем предыдущее состояние после частично выполненной загрузки.
    stateComplectation.assembly = snapshot.assembly;
    stateComplectation.complectations = snapshot.complectations;
    stateComplectation.leftToDo = snapshot.leftToDo;

    // Отмененный запрос не отображаем как ошибку загрузки.
    if (isAbortError(error)) return false;

    // Устанавливаем ошибку только для таблицы комплектации.
    state.isComplectationFetchError = true;

    if (isClientError(error)) {
      // Показываем полученное от сервера сообщение через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  }
};

/**
 * Повторяет только запросы таблицы заказов.
 */
const refreshOrders = async (): Promise<void> => {
  // Показываем общий loader на время точечного обновления таблицы.
  state.loader = true;

  try {
    // Загружаем только данные заказов.
    await loadOrders();
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    state.loader = false;
  }
};

/**
 * Повторяет только запросы таблицы полной комплектации.
 */
const refreshComplectations = async (): Promise<void> => {
  // Показываем общий loader на время точечного обновления таблицы.
  state.loader = true;

  try {
    // Загружаем только данные полной комплектации.
    await loadDeepComplectations();
  } finally {
    // Гарантированно скрываем loader после завершения запроса.
    state.loader = false;
  }
};

/**
 * Инициализирует объект дефицита и независимые таблицы модального окна.
 */
const init = async (): Promise<void> => {
  if (!canViewDeficit.value) return;
  // Проверяем наличие сборки, переданной в модальное окно.
  if (!props.assembly) {
    showMessage('', 'Ошибка получение сборки', 'e');
    return;
  }

  // Устанавливаем актуальную сборку и формируем строку объекта дефицита.
  state.assembly = props.assembly;
  setIzd();

  // Показываем общий loader на время параллельной загрузки таблиц.
  state.loader = true;

  try {
    // Загружаем независимые таблицы параллельно с отдельными флагами ошибок.
    await Promise.all([loadOrders(), loadDeepComplectations()]);
  } finally {
    // Гарантированно скрываем loader после завершения инициализации.
    state.loader = false;
  }
};

/**
 * Полностью очищает данные и ошибки после закрытия модального окна.
 */
const reset = (): void => {
  // Очищаем данные composable только после полного закрытия модалки.
  resetComplectations();
  resetOrders();

  // Возвращаем локальное состояние к исходным значениям.
  state.assembly = null;
  state.izd = null;
  state.selectedItems = [];
  state.isOrdersFetchError = false;
  state.isComplectationFetchError = false;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      // Скрываем loader и очищаем состояние только при закрытии модалки.
      state.loader = false;
      reset();

      console.log('state', state);
    }
  }
);
</script>

<style scoped>
.modal-deep-deficit-for-object__content,
.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  display: flex;
  flex-direction: column;
}

.modal-deep-deficit-for-object__content {
  gap: 20px;
}

.modal-deep-deficit-for-object__row {
  display: flex;
  gap: 15px;
  align-items: flex-start;
}

.modal-deep-deficit-for-object__complectation-content,
.modal-deep-deficit-for-object__complectation-info {
  gap: 10px;
}

.modal-deep-deficit-for-object__info {
  width: min-content;
}

.modal-deep-deficit-for-object__complectation-info {
  font-size: 14px;
}

.modal-deep-deficit-for-object__object-table {
  width: 100%;
}

.modal-deep-deficit-for-object__attention {
  color: var(--status-errorDark);
}

.modal-deep-deficit-for-object__buttons {
  display: grid;
  /* Свободные колонки сохраняют центр действий и место для экспорта справа. */
  grid-template-columns: minmax(0, 1fr) auto minmax(max-content, 1fr);
  align-items: center;
  gap: 20px;
}

.modal-deep-deficit-for-object__actions,
.modal-deep-deficit-for-object__exports {
  display: flex;
  align-items: center;
  gap: 20px;
}

.modal-deep-deficit-for-object__actions {
  grid-column: 2;
  justify-self: center;
}

.modal-deep-deficit-for-object__exports {
  grid-column: 3;
  justify-self: end;
}

.modal-deep-deficit-for-object__buttons :deep(.button-yui-kit) {
  box-sizing: border-box;
  flex-shrink: 0;
  height: 50px;
  min-height: 50px;
  padding-block: 0;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .modal-deep-deficit-for-object__buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
}
</style>
