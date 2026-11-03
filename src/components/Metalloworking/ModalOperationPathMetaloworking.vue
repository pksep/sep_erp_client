<template>
  <ModalRight
    class="operation-path-modal"
    data-tour-id="ModalOperationPathMetaloworking-Main"    display-close-btn
    :data-testid="dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader && !state.fetchedMetaloworking"
    :on-unmount-support="startProductionPathTour"
    :open
    :width="isProductionTaskView ? '1650px' : '1681px'"
    @unmount-close="closeModal"
    @unmount-refresh="initialize"
  >
    <template #title>Производственный путь</template>
    <div
      id="spec_table"
      class="modal-operation-path-metalloworking__main"
      data-testid="ModalOperationPathMetaloworking-LoadingBlock"
    >
      <Information
        v-if="state.fetchedMetaloworking?.detal"
        ref="information"
        data-testid="ModalOperationPath-InformationDetal"
        :entity="state.fetchedMetaloworking.detal"
        :entity-type="ActionEntityTypes.detal"
        :metalloworkin="state.fetchedMetaloworking"
        :operation="displayedOperation"
        :production-task-id="state.selectedProductionTaskId"
        :production-task-quantity="state.selectedProductionTaskQuantity"
        @unmount-refresh="handleHeaderExecuterRefresh"
      >
        <template
          v-if="isProductionTaskView"
          #production-tasks="{ warehouseQuantity }"
        >
          <OperationPathTasks
            ref="productionTasks"
            :entity-id="state.fetchedMetaloworking.detal.id"
            :entity-type="EntityTypes.detal"
            :production-task-id="state.selectedProductionTaskId"
            :warehouse-quantity="warehouseQuantity"
            @unmount-refresh="handleHeaderExecuterRefresh"
            @unmount-select="handleSelectProductionTask"
          />
        </template>
      </Information>

      <div
        class="operation_table"
        data-testid="ModalOperationPathMetaloworking-OperationTable-Wrapper"
      >
        <MiniLoader
          v-if="
            state.loader ||
            (state.selectedProductionTaskId &&
              state.selectedProductionTaskQuantity === null &&
              productionTasks?.isLoading !== false)
          "
        />
        <p
          v-else-if="
            state.selectedProductionTaskId &&
            state.selectedProductionTaskQuantity === null
          "
          role="status"
        >
          Для отображения данных выбранного ПЗ необходимо загрузить список ПЗ.
          При ошибке нажмите «Повторить загрузку ПЗ» или выберите «ЗАКАЗАНО НА
          СКЛАД».
        </p>
        <OperationPathInfo
          v-else-if="
            state.fetchedMetaloworkingProcess && state.fetchedMetaloworking
          "
          ref="operationTable"
          data-testid="ModalOperationPathMetaloworking-OperationTable"
          :izdeles="state.fetchedMetaloworking"
          :metaloworking-id="metaloworkingId"
          :production-task-id="state.selectedProductionTaskId"
          :production-task-quantity="state.selectedProductionTaskQuantity"
          :tp="state.fetchedMetaloworkingProcess"
          @unmount-ban-mark="unmountBanMark"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
          @unmount-refresh="initialize()"
        />
        <h3
          v-else
          data-testid="ModalOperationPathMetaloworking-OperationTable-NotFound"
        >
          У данной детали нет активного тех процесса
        </h3>
      </div>

      <OperationPathAdditionalProcess
        ref="additionalProcess"
        data-tour-id="ModalOperationPathMetaloworking-AdditionalProcess"
        :catalog-entity-id="state.fetchedMetaloworking?.detal?.id"
        :catalog-entity-type="EntityTypes.detal"
        :entity-id="props.metaloworkingId"
        :entity-type="StockOrderType.metall"
        :modal-open="props.open"
        :operation-id="displayedOperation?.id"
        :production-task-id="state.selectedProductionTaskId"
        @unmount-active-operation-position="handleActiveOperationPosition"
        @unmount-refresh="handleAdditionalProcessExecuterRefresh"
      />

      <Accordion
        data-testid="ModalOperationPathMetaloworking-Materials"
        data-tour-id="ModalOperationPathMetaloworking-Materials"
        title="Материалы"
        :open="state.openedTables.materials"
        :type="AccordionTypeEnum.minor"
        @unmount-toggle="
          isOpen => handleComplectationToggle('materials', isOpen)
        "
      >
        <MiniLoader v-if="state.isComplectationLoading" />
        <ComplectationTableNew
          v-else
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.materials"
          :type="IzdType.material"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>
    </div>

    <template #bottom>
      <div
        id="button_control"
        class="action-buttons"
        data-testid="ModalOperationPath-ContainerOutBtnControl"
      >
        <div class="action-buttons__block"></div>

        <div class="action-buttons__block">
          <YButton
            data-testid="ModalOperationPath-btn-Update"
            data-tour-id="ModalOperationPathMetaloworking-Cancel"
            type="outline"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            data-testid="ModalOperationPath-btn-Update"
            data-tour-id="ModalOperationPathMetaloworking-Refresh"
            @click="handleClickRefresh"
          >
            Обновить
          </YButton>
        </div>

        <div class="action-buttons__block">
          <HtmlTablePrintControl
            button-size="medium"
            data-testid="ModalOperationPathMetaloworking-Button-Print"
            data-tour-id="ModalOperationPathMetaloworking-Print"
            print-target="#spec_table"
            selection-key="components/Metalloworking/ModalOperationPathMetaloworking:print"
            type="outline"
            right-modal
            :print-action="printPage"
          />

          <YTooltip
            position="top-center"
            :hint="exportDisabledReason"
            :is-can-show="Boolean(exportDisabledReason)"
          >
            <YButton
              data-testid="ModalOperationPathMetaloworking-Button-Export"
              data-tour-id="ModalOperationPathMetaloworking-Export"
              type="outline"
              :aria-label="
                exportDisabledReason
                  ? `Экспорт в EXCEL. ${exportDisabledReason}`
                  : 'Экспорт в EXCEL'
              "
              :disabled="isExporting"
              @click="exportOperationPathToExcel"
            >
              Экспорт в EXCEL
            </YButton>
          </YTooltip>
          <YButton
            data-testid="ModalOperationPathMetaloworking-Button-History"
            data-tour-id="ModalOperationPathMetaloworking-History"
            type="outline"
            @click="information?.openHistory()"
          >
            История изменений
          </YButton>
          <YTooltip
            hint="Сначала выберите операцию"
            position="top-right"
            :is-can-show="!state.selectedOperation?.id"
          >
            <YButton
              data-testid="ModalOperationPathMetaloworking-Button-AddMark"
              data-tour-id="ModalOperationPathMetaloworking-AddMark"
              type="outline"
              :disabled="!state.selectedOperation?.id"
              @click="addMarkChild"
            >
              Добавить отметку
            </YButton>
          </YTooltip>
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import { useTour } from '@/extensions/use-tour';
import { modalOperationPathMetaloworkingTour } from './modal-operation-path-metaloworking.tour';
/**
 * [TemplateDiscovery]:
 * /metalloworkingsclad  Металлообработка склад
 * [DiscoveryConditions]:
 * Кликнул на "Операции"
 */
import OperationPathInfo from '@/components/Sclad/OperationPathInfo.vue';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useMetalworkingStore } from '@/stores/metaloworking';
import {
  IOperationPathHeaderOperation,
  TOperationPathComplectationTable
} from '@/components/Assembly/interfaces/interfaces';
import {
  IModalOperationPathMetaloworkingEmit,
  IModalOperationPathMetaloworkingProps
} from '@/components/Metalloworking/interfaces/interfaces';
import { printTableSafely } from '@/utils/print/print-html-safely';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import {
  ActionEntityTypes,
  EntityTypes,
  IzdType,
  ModelMarks,
  ModelOperation,
  OperationPathExcelExportSourceType,
  StockOrderType
} from '@pksep/zod-shared';
import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';
import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { isAbortError, showMessage } from '@/utils';
import { isClientError } from '@pksep/reqi';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import useOperationPathExcelExport from '@/extensions/excel-export/use-operation-path-excel-export';
import MiniLoader from '@/UI/MiniLoader.vue';
import OperationPathAdditionalProcess from '@/components/ProductionTask/OperationPathAdditionalProcess.vue';
import OperationPathTasks from '@/components/ProductionTask/OperationPathTasks.vue';
import type { IProductionTaskByEntity } from '@/api/interface/production-task-by-entity.interface';
import type { IOperationPathTaskContext } from '@/components/ProductionTask/interface/operation-path-tasks';

const metalworkingStore = useMetalworkingStore();
const emit = defineEmits<IModalOperationPathMetaloworkingEmit>();

const {
  initComplectationTable,
  state: stateComplectTable,
  resetComplectationTable
} = useComplectationTable();

const props = withDefaults(
  defineProps<IModalOperationPathMetaloworkingProps>(),
  {}
);

/** Выбирает вид по контексту открытия, независимо от текущего выбора склада/ПЗ. */
const isProductionTaskView = computed<boolean>(() => {
  // Наличие ПЗ у сущности само по себе не включает новый вид модалки.
  return Boolean(props.productionTaskId);
});

const { exportDisabledReason, exportOperationPathToExcel, isExporting } =
  useOperationPathExcelExport(
    OperationPathExcelExportSourceType.metalworking,
    () => props.metaloworkingId
  );

const taskContext: IOperationPathTaskContext = {
  selectedProductionTaskId: props.productionTaskId || null,
  selectedProductionTaskQuantity: null,
  entityRequestVersion: 0
};

const state = reactive({
  ...taskContext,
  fetchedMetaloworkingProcess: null,
  fetchedMetaloworking: null,

  shipments: null,
  komplect: [],
  mass_detal: 0,
  markSelected: null,
  selectedOperation: null,
  activeOperationPositionId: null as number | null,
  activeProductionTaskId: null as number | null,

  loader: false,
  isEntityFetchError: false,
  isComplectationLoading: false,
  isComplectationLoaded: false,
  complectationRequestVersion: 0,
  openedTables: {
    cbeds: false,
    detals: false,
    materials: false
  },
  characteristic: computed(() => {
    if (!state.fetchedMetaloworking?.detal?.workpiece_characterization)
      return '';
    return state.fetchedMetaloworking?.detal?.workpiece_characterization;
  })
});

const operationTable = ref();
const information = ref<InstanceType<typeof Information> | null>(null);
const productionTasks = ref<InstanceType<typeof OperationPathTasks> | null>(
  null
);
const additionalProcess = ref<InstanceType<
  typeof OperationPathAdditionalProcess
> | null>(null);

/** Переключает производственный путь между складским количеством и выбранным ПЗ. */
const handleSelectProductionTask = async (
  task: IProductionTaskByEntity | null
): Promise<void> => {
  const productionTaskId = task?.id || null;
  const changed = state.selectedProductionTaskId !== productionTaskId;
  // Количество приходит из той же позиции, что и в списке заказов.
  state.selectedProductionTaskId = productionTaskId;
  state.selectedProductionTaskQuantity = task?.quantity ?? null;
  if (!changed) return;
  state.selectedOperation = null;
  state.markSelected = null;
  state.activeOperationPositionId = null;
  state.activeProductionTaskId = null;
  await initialize();
};

/**
 * Возвращает операцию для информационного блока и связанного процесса ПЗ.
 */
const displayedOperation = computed<IOperationPathHeaderOperation | null>(
  () => {
    const operations = state.fetchedMetaloworkingProcess?.operations || [];
    let displayedOperation: ModelOperation | null = null;

    // При открытии из ячейки операции показываем именно нажатую операцию.
    if (props.operationId) {
      displayedOperation =
        operations.find(operation => operation.id === props.operationId) ||
        null;
    } else {
      // Обычные точки входа сохраняют прежнюю первую операцию маршрута.
      displayedOperation = operations[0] || null;
    }

    if (!displayedOperation || !state.activeOperationPositionId) {
      return displayedOperation;
    }

    // Для изменения оборудования используем позицию подсвеченного ПЗ.
    return {
      ...displayedOperation,
      operationPositionId: state.activeOperationPositionId
    };
  }
);

/**
 * Синхронизирует шапку с позицией операции подсвеченного ПЗ.
 *
 * @param operationPositionId Идентификатор позиции операции или его отсутствие.
 * @param productionTaskId Идентификатор подсвеченного ПЗ или его отсутствие.
 */
const handleActiveOperationPosition = (
  operationPositionId: number | null,
  productionTaskId: number | null
): void => {
  state.activeOperationPositionId = operationPositionId;
  state.activeProductionTaskId = productionTaskId;
};

const unmountSelectOperation = (operation: ModelOperation): void => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

const unmountSelectMark = (mark: ModelMarks): void => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

const unmountBanMark = (mark: ModelMarks): void => {
  emit('unmount-mark-ban', mark);
};

/** Обновляет операции и данные выбранного ПЗ после изменения отметок. */
const unmountChangeOperations = async (
  opreations: ModelOperation[]
): Promise<void> => {
  emit('unmount-change-operations', opreations);
  // Общий запрос техпроцесса не содержит обогащения выбранного ПЗ.
  await initialize();
  await productionTasks.value?.refresh();
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;

  operationTable.value.addMark(state.selectedOperation);
  state.selectedOperation = null;
};

/**
 * Синхронизирует состояние таблицы комплектации и запускает первую загрузку.
 *
 * @param table Ключ раскрываемой таблицы комплектации.
 * @param isOpen Новое состояние аккордеона.
 */
const handleComplectationToggle = (
  table: TOperationPathComplectationTable,
  isOpen: boolean
): void => {
  // Храним состояние явно, чтобы повторное открытие модалки было закрытым.
  state.openedTables[table] = isOpen;

  if (isOpen && !state.isComplectationLoaded && !state.isComplectationLoading) {
    // Данные материалов загружаются только при первом раскрытии таблицы.
    void loadComplectation();
  }
};

/**
 * Печатает прежнее представление производственного пути детали.
 */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  const style = document.createElement('style');
  style.textContent = '.link { }';
  document.head.appendChild(style);

  await printTableSafely({
    columnSelection,
    printable: 'spec_table',
    type: 'html',
    targetStyles: ['*'],
    ignoreElements: ['button_control'],
    documentTitle: 'Производственный путь детали',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          max-width: 100% !important;
        }
        body {
          zoom: 0.8;
        }
      }
    `
  });

  style.remove();
};

/**
 * Загружает основную сущность металлообработки для модального окна.
 *
 * @param productionTaskId ПЗ, относительно которого обогащаются операции.
 */
const loadMetalworking = async (
  productionTaskId: number | null | undefined = state.selectedProductionTaskId
): Promise<boolean> => {
  const requestVersion = ++state.entityRequestVersion;
  // Сохраняем основные данные до повторного запроса.
  const snapshot = {
    fetchedMetaloworkingProcess: state.fetchedMetaloworkingProcess,
    fetchedMetaloworking: state.fetchedMetaloworking
  };

  // Сбрасываем ошибку всего модального окна только перед основным запросом.
  state.isEntityFetchError = false;

  try {
    if (props.detal) {
      // Используем переданную деталь без дополнительного запроса сущности.
      state.fetchedMetaloworkingProcess = props.detal?.techProcesses || null;
      state.fetchedMetaloworking = { detal: props.detal };
      return true;
    }

    // Выполняем основной запрос, необходимый для отображения модального окна.
    const work = await metalworkingStore.fetchMetaloworkingById(
      props.metaloworkingId,
      productionTaskId
    );

    // Быстрое переключение ПЗ не позволяет позднему ответу заменить текущий путь.
    if (requestVersion !== state.entityRequestVersion) return false;

    if (!work) {
      // Пустой ответ основного запроса отображаем на все модальное окно.
      state.isEntityFetchError = true;
      return false;
    }

    // Нормализуем номер заказа только после успешной загрузки сущности.
    if (work.number_order.split('_').length > 1) {
      work.number_order = work.number_order.split('_')[0];
    }

    // Заменяем основные данные модалки только после успешного ответа.
    state.fetchedMetaloworkingProcess = work?.detal?.techProcesses || null;
    state.fetchedMetaloworking = work;
    return true;
  } catch (error) {
    if (requestVersion !== state.entityRequestVersion) return false;
    // Восстанавливаем основные данные после ошибки запроса.
    state.fetchedMetaloworkingProcess = snapshot.fetchedMetaloworkingProcess;
    state.fetchedMetaloworking = snapshot.fetchedMetaloworking;

    // Отмененный запрос не отображаем как ошибку модального окна.
    if (isAbortError(error)) return false;

    // Ошибка основного запроса скрывает содержимое всего модального окна.
    state.isEntityFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение API через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    // Для неизвестной ошибки показываем общее сообщение.
    throw error;
  }
};

/**
 * Загружает материалы металлообработки для раскрытого аккордеона.
 */
const loadComplectation = async (): Promise<boolean> => {
  // Не запускаем второй одинаковый запрос во время текущей загрузки.
  if (state.isComplectationLoading) return false;

  // Сбрасываем ошибку только таблицы материалов перед повторной попыткой.
  stateComplectTable.isFetchError = false;

  if (!state.fetchedMetaloworking?.detal) {
    // Отсутствие основной детали отображаем ошибкой внутри таблицы.
    stateComplectTable.isFetchError = true;
    return false;
  }

  // Не перекрываем loader-ом всю модалку при ленивой загрузке материалов.
  const currentRequestVersion = ++state.complectationRequestVersion;
  state.isComplectationLoading = true;

  try {
    // Переиспользуем существующую цепочку расчета комплектации детали.
    const isLoaded = await initComplectationTable(
      IzdType.detal,
      state.fetchedMetaloworking.detal
    );

    if (currentRequestVersion !== state.complectationRequestVersion) {
      // Не применяем результат загрузки, завершившейся после закрытия модалки.
      return false;
    }

    // Успешные данные остаются в кеше до закрытия модального окна.
    state.isComplectationLoaded = isLoaded;
    return isLoaded;
  } catch (error) {
    // Отмененный запрос не отображаем как ошибку таблицы.
    if (isAbortError(error)) return false;

    // Неожиданная ошибка относится только к таблице материалов.
    stateComplectTable.isFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение API через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  } finally {
    if (currentRequestVersion === state.complectationRequestVersion) {
      // Скрываем loader только для последней актуальной загрузки.
      state.isComplectationLoading = false;
    }
  }
};

/**
 * Загружает основную сущность без преждевременной загрузки аккордеонов.
 */
const initialize = async (
  productionTaskId: number | null | undefined = state.selectedProductionTaskId
): Promise<void> => {
  const requestVersion = state.entityRequestVersion + 1;
  // Показываем loader на время полной инициализации модального окна.
  state.loader = true;

  try {
    // Не подготавливаем локальные данные после ошибки основной сущности.
    if (!(await loadMetalworking(productionTaskId))) return;

    // Подготавливаем дополнительные данные переданной детали локально.
    if (props.detal) {
      const izd = props.detal;
      const komplect = [];
      const massDetal = izd.characteristic?.[0]?.znach || 0;

      if (izd.materialList) {
        const mat = izd.materialList;
        for (const m of mat) {
          komplect.push({
            type: 'РМ',
            designation: m.designation,
            name: m.name,
            quantity: m.quantity,
            units: m.measureId
          });
        }
      }

      // Заменяем дополнительные данные только после успешной подготовки.
      state.mass_detal = massDetal;
      state.komplect = komplect;
    }
  } finally {
    // Гарантированно скрываем loader после завершения загрузки.
    if (requestVersion === state.entityRequestVersion) state.loader = false;
  }
};

/**
 * Перечитывает заголовок и открытую таблицу ПЗ после смены оборудования.
 * @param productionTaskId ПЗ из события изменения назначения.
 */
const handleHeaderExecuterRefresh = async (
  productionTaskId?: number | null
): Promise<void> => {
  // Обновляем данные без глобального loader, который размонтирует открытые таблицы.
  await loadMetalworking(
    productionTaskId ??
      (props.productionTaskId
        ? state.selectedProductionTaskId
        : state.activeProductionTaskId || props.productionTaskId)
  );

  // Закрытый аккордеон не выполняет запрос благодаря своему публичному методу.
  await additionalProcess.value?.refreshIfOpen();
};

/**
 * Перечитывает шапку после того, как таблица уже обновила свои данные.
 * @param productionTaskId ПЗ, таблица которого уже обновлена.
 */
const handleAdditionalProcessExecuterRefresh = async (
  productionTaskId: number | null
): Promise<void> => {
  // Таблица уже обновилась; перечитываем шапку без размонтирования аккордеона.
  await loadMetalworking(
    productionTaskId ??
      (props.productionTaskId ? state.selectedProductionTaskId : undefined)
  );
};

/**
 * Повторяет основную загрузку и уже раскрытую таблицу материалов.
 */
const handleClickRefresh = async (): Promise<void> => {
  await productionTasks.value?.refresh();
  // Обновляем основную сущность прежним запросом модального окна.
  await initialize();

  if (Object.values(state.openedTables).some(Boolean)) {
    // Раскрытые материалы обновляем и после предыдущей ошибки загрузки.
    await loadComplectation();
  }
};

/**
 * Повторяет только запросы таблицы комплектации.
 */
const refreshComplectation = async (): Promise<void> => {
  // Повторяем только запросы комплектации для текущей детали.
  await loadComplectation();
};

const closeModal = (): void => {
  emit('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      state.selectedProductionTaskId = props.productionTaskId || null;
      state.selectedProductionTaskQuantity = null;
      if (!props.metaloworkingId) return closeModal();
      await initialize();
    } else {
      // Полностью очищаем данные и ошибки после закрытия окна.
      resetComplectationTable();
      state.complectationRequestVersion += 1;
      state.isComplectationLoading = false;
      state.isComplectationLoaded = false;
      state.openedTables.cbeds = false;
      state.openedTables.detals = false;
      state.openedTables.materials = false;
      state.fetchedMetaloworking = null;
      state.entityRequestVersion += 1;
      state.selectedProductionTaskId = null;
      state.selectedProductionTaskQuantity = null;
      state.fetchedMetaloworkingProcess = null;
      state.activeOperationPositionId = null;
      state.activeProductionTaskId = null;
      state.komplect = [];
      state.mass_detal = 0;
      state.isEntityFetchError = false;
    }
  },
  {
    immediate: true
  }
);

const { startThisTour } = useTour(
  'modal-operation-path-metaloworking-tour',
  modalOperationPathMetaloworkingTour
);

/** Дожидается серверных данных обеих таблиц перед запуском тура. */
const startProductionPathTour = async (): Promise<void> => {
  if (state.loader) {
    // Основной производственный путь может ещё загружаться.
    await new Promise<void>(resolve => {
      watch(
        () => state.loader,
        isLoading => {
          if (!isLoading) resolve();
        },
        { once: true }
      );
    });
  }

  if (!props.open) return;

  if (
    Object.values(state.openedTables).some(Boolean) &&
    state.isComplectationLoading
  ) {
    // Открытая таблица появится в DOM после штатной загрузки комплектации.
    await new Promise<void>(resolve => {
      watch(
        () => state.isComplectationLoading,
        isLoading => {
          if (!isLoading) resolve();
        },
        { once: true }
      );
    });
  }

  if (!props.open) return;

  try {
    // Раздел использует штатные запросы списка ПЗ и операций.
    await additionalProcess.value?.openForTour();
  } finally {
    // useTour сохраняет только элементы, смонтированные к моменту запуска.
    await nextTick();
    if (props.open) startThisTour();
  }
};
</script>

<style scoped>
.head_block {
  display: flex;
  justify-content: space-between;
  background: #c1c1c1;
  padding-left: 10px;
  padding-right: 10px;
  flex-direction: column;
}
.head_block div {
  display: flex;
}
.head_block div p {
  width: 50%;
}
.span-type-files-pdf {
  height: 500px;
}
#viewer-frame-pdf {
  width: 100%;
  height: 100%;
}
.abnf {
  padding: 10px;
  cursor: pointer;
}
.slider {
  margin: 5px;
  display: flex;
  justify-content: space-between;
  align-content: center;
  padding: 10px;
  user-select: none;
}
.left-block {
  width: 40%;
}
.left-block p {
  margin-top: 8px;
}
.left-block p span {
  padding: 2px;
}
.right-block {
  width: 60%;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
}
textarea {
  width: 90%;
  border: 1px solid #d3d3d3;
  border-radius: 4px;
}
h4 {
  font-weight: inherit;
  font-size: 20px;
}
.main-fb-modal-block p {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
}

.main-fb-modal-block > p * {
  margin-left: 10px;
}

table {
  width: 100%;
}
table th {
  text-align: start;
}

.action-buttons {
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 15px;
}

.action-buttons__block {
  display: flex;
  gap: 20px;
}

.action-buttons__block:first-child {
  flex: 1 1 0;
}

.action-buttons__block:nth-child(2) {
  flex: 1 1 33%;
  justify-content: flex-end;
}

.action-buttons__block:last-child {
  flex: 1 1 33%;
  justify-content: flex-end;
}

.modal-operation-path-metalloworking__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.medium {
  height: 50px;
}

.operation-path-modal {
  --modal-right-vertical-padding: 30px;
  --modal-right-horizontal-padding: 30px;
}

.operation-path-modal :deep(.modal-right__title) {
  --base-title-font-size: 20px;
  font-weight: 700;
}

.operation-path-modal :deep(.modal-right__title .base-title__title) {
  line-height: 120%;
  font-weight: 700;
}

.operation-path-modal :deep(.modal-right__button) {
  width: 24px;
  min-width: 24px;
  height: 24px;
  min-height: 24px;
  padding: 0;
}

.operation-path-modal :deep(.base-title__icon) {
  width: 24px;
  height: 24px;
}

.operation-path-modal :deep(.operation-path-info__table),
.operation-path-modal :deep(.operation-by-pt-table),
.operation-path-modal :deep(.complectation-table),
.operation-path-modal :deep(.table__table) {
  width: 100% !important;
}
</style>
