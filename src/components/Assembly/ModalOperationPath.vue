<template>
  <ModalRight
    class="operation-path-modal"
    data-tour-id="ModalOperationPath-Main"
    width="1935px"
    display-close-btn
    :data-testid="props.dataTestid"
    :is-error="state.isEntityFetchError"
    :loader="state.loader && !state.fetchedAssemble"
    :on-unmount-support="startProductionPathTour"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-end-animation="emits('unmount-end-animation')"
    @unmount-refresh="initialize"
  >
    <template #title>Производственный путь</template>
    <div id="spec_table" class="modal-operatiin-path__main">
      <Information
        v-if="state.fetchedAssemble?.cbed || state.fetchedAssemble?.product"
        ref="information"
        data-testid="ModalOperationPath-InformationCbed"
        :assemble="state.fetchedAssemble"
        :entity="state.fetchedAssemble.cbed || state.fetchedAssemble.product"
        :entity-type="state.typeIzd"
        :operation="displayedOperation"
        :production-task-id="state.selectedProductionTaskId"
        :production-task-quantity="state.selectedProductionTaskQuantity"
        :required-quantity="requiredQuantity"
        @unmount-refresh="handleHeaderExecuterRefresh"
      >
        <template #production-tasks>
          <OperationPathTasks
            v-if="productionTaskEntityType"
            ref="productionTasks"
            :entity-id="
              state.fetchedAssemble.cbed?.id ||
              state.fetchedAssemble.product?.id
            "
            :entity-type="productionTaskEntityType"
            :production-task-id="state.selectedProductionTaskId"
            @unmount-refresh="handleHeaderExecuterRefresh(false)"
            @unmount-select="handleSelectProductionTask"
          />
        </template>
      </Information>
      <div data-testid="ModalOperationPath-OperationTable-Wrapper">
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
          При ошибке нажмите «Повторить загрузку ПЗ».
        </p>
        <OperationTable
          v-else-if="state.fetchedAssembleTechProcess"
          ref="refsOperationTable"
          data-testid="ModalOperationPath-OperationTable"
          :is-assembly="true"
          :izdeles="state.fetchedAssemble"
          :production-task-id="state.selectedProductionTaskId"
          :production-task-quantity="requiredQuantity"
          :tp="state.fetchedAssembleTechProcess"
          @unmount-change-operations="unmountChangeOperations"
          @unmount-mark="unmountSelectMark"
          @unmount-operation="unmountSelectOperation"
          @unmount-refresh="handleHeaderExecuterRefresh()"
        />
        <h3 v-else data-testid="ModalOperationPath-h3-noActiveTechProcess">
          У данной сборки нет активного тех процесса
        </h3>
      </div>

      <OperationPathAdditionalProcess
        ref="additionalProcess"
        data-tour-id="ModalOperationPath-AdditionalProcess"
        :catalog-entity-id="
          state.fetchedAssemble?.cbed?.id || state.fetchedAssemble?.product?.id
        "
        :catalog-entity-type="productionTaskEntityType"
        :entity-id="props.assembleId"
        :entity-type="StockOrderType.ass"
        :modal-open="props.open"
        :operation-id="displayedOperation?.id"
        :production-task-id="state.selectedProductionTaskId"
        @unmount-active-operation-position="handleActiveOperationPosition"
        @unmount-refresh="handleAdditionalProcessExecuterRefresh"
      />

      <Accordion
        data-testid="ModalOperationPath-Cbeds"
        data-tour-id="ModalOperationPath-Cbeds"
        title="Сборки"
        :open="state.openedTables.cbeds"
        :type="AccordionTypeEnum.minor"
        @unmount-toggle="isOpen => handleComplectationToggle('cbeds', isOpen)"
      >
        <MiniLoader v-if="state.isComplectationLoading" />
        <ComplectationTableNew
          v-else
          hide-calculated-complectation-date
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.cbeds"
          :type="IzdType.cbed"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>

      <Accordion
        data-testid="ModalOperationPath-Detals"
        data-tour-id="ModalOperationPath-Detals"
        title="Детали"
        :open="state.openedTables.detals"
        :type="AccordionTypeEnum.minor"
        @unmount-toggle="isOpen => handleComplectationToggle('detals', isOpen)"
      >
        <MiniLoader v-if="state.isComplectationLoading" />
        <ComplectationTableNew
          v-else
          hide-calculated-complectation-date
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="stateComplectTable.detals"
          :type="IzdType.detal"
          @unmount-refresh="refreshComplectation"
        />
      </Accordion>

      <Accordion
        data-testid="ModalOperationPath-Materials"
        data-tour-id="ModalOperationPath-Materials"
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
          hide-calculated-complectation-date
          :is-fetch-error="stateComplectTable.isFetchError"
          :items="materialItems"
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
            data-tour-id="ModalOperationPath-Cancel"
            type="outline"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            data-testid="ModalOperationPath-btn-Update"
            data-tour-id="ModalOperationPath-Refresh"
            @click="handleClickRefresh()"
          >
            Обновить
          </YButton>
        </div>

        <div class="action-buttons__block">
          <HtmlTablePrintControl
            button-size="medium"
            data-testid="ModalOperationPath-btn-StatusPrint"
            data-tour-id="ModalOperationPath-Print"
            print-target="#spec_table"
            selection-key="components/Assembly/ModalOperationPath:print"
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
              data-testid="ModalOperationPath-btn-StatusPrint"
              data-tour-id="ModalOperationPath-Export"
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
            data-testid="ModalOperationPath-btn-History"
            data-tour-id="ModalOperationPath-History"
            type="outline"
            @click="information?.openHistory()"
          >
            История изменений
          </YButton>

          <YTooltip
            hint="Сначала выберите операцию"
            hint-class="button-tooltip"
            position="top-right"
            :is-can-show="
              !state.selectedOperation?.id || state.selectedOperation?.idx === 1
            "
          >
            <YButton
              data-testid="ModalOperationPath-btn-StatusAddMark"
              data-tour-id="ModalOperationPath-AddMark"
              type="outline"
              :disabled="
                !state.selectedOperation?.id ||
                state.selectedOperation?.idx === 1
              "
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
import { modalOperationPathTour } from './modal-operation-path.tour';
/**
 * [TemplateDiscovery]:
 * /assembly Сборка
 * [DiscoveryConditions]:
 * Кликнул на ячейку в колонке Операции "Иконка крестика"
 */

import OperationTable from '@/components/Sclad/OperationPathInfo.vue';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import useAssemble from '@/api/assemble';
import {
  IModalOperationPathEmit,
  IModalOperationPathProps,
  IOperationPathHeaderOperation,
  TOperationPathComplectationTable
} from '@/components/Assembly/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import Information from '@/components/Assembly/Information.vue';
import {
  ActionEntityTypes,
  EntityTypes,
  IzdType,
  ModelOperation,
  OperationPathExcelExportSourceType,
  StockOrderType
} from '@pksep/zod-shared';
import ComplectationTableNew from '@/components/Assembly/ComplectationTableNew.vue';
import useComplectationTable from '@/components/Assembly/extenstions/use-complectation-table';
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

const assembleApi = useAssemble();
const {
  initComplectationTable,
  state: stateComplectTable,
  resetComplectationTable
} = useComplectationTable();

const emits = defineEmits<IModalOperationPathEmit>();

const props = withDefaults(defineProps<IModalOperationPathProps>(), {});

const { exportDisabledReason, exportOperationPathToExcel, isExporting } =
  useOperationPathExcelExport(
    OperationPathExcelExportSourceType.assembly,
    () => props.assembleId,
    () => state.selectedProductionTaskId
  );

const refsOperationTable = ref(null);
const information = ref<InstanceType<typeof Information> | null>(null);
const productionTasks = ref<InstanceType<typeof OperationPathTasks> | null>(
  null
);
const additionalProcess = ref<InstanceType<
  typeof OperationPathAdditionalProcess
> | null>(null);

const taskContext: IOperationPathTaskContext = {
  selectedProductionTaskId: props.productionTaskId || null,
  selectedProductionTaskQuantity: null,
  entityRequestVersion: 0
};

const state = reactive({
  ...taskContext,
  tp: null,

  loader: false,
  isEntityFetchError: false,
  isComplectationLoading: false,
  isComplectationLoaded: false,
  complectationRequestVersion: 0,
  fetchedAssembleTechProcess: null,
  fetchedAssemble: null,

  openedTables: {
    cbeds: false,
    detals: false,
    materials: false
  },

  typeOperation: null,

  markSelected: null,
  selectedOperation: null,
  activeOperationPositionId: null as number | null,
  activeProductionTaskId: null as number | null,
  typeIzd: ActionEntityTypes.cbed
});

/** Единая потребность пути: количество ПЗ или ещё не оприходованный заказ. */
const requiredQuantity = computed<number | null>(() => {
  // Не заменяем ещё не загруженное количество ПЗ общим заказом.
  if (state.selectedProductionTaskId)
    return state.selectedProductionTaskQuantity;

  // Отметки уже исключают оприходованные изделия: знаменатель должен их исключать тоже.
  return Math.max(
    Number(state.fetchedAssemble?.kolvo_shipments ?? 0) -
      Number(state.fetchedAssemble?.kolvo_create ?? 0),
    0
  );
});

/** Обновляет путь по выбранному ПЗ; null включает общий контекст заказов склада. */
const handleSelectProductionTask = async (
  task: IProductionTaskByEntity | null
): Promise<void> => {
  const productionTaskId = task?.id || null;
  const changed = state.selectedProductionTaskId !== productionTaskId;
  const quantityChanged =
    state.selectedProductionTaskQuantity !== (task?.quantity ?? null);
  // Количество приходит из той же позиции, что и в списке заказов.
  state.selectedProductionTaskId = productionTaskId;
  state.selectedProductionTaskQuantity = task?.quantity ?? null;
  if (!changed && !quantityChanged) return;
  // Немедленно инвалидируем ответ комплектации предыдущего ПЗ.
  resetComplectationTable();
  state.complectationRequestVersion += 1;
  state.isComplectationLoaded = false;
  state.isComplectationLoading = false;
  if (!changed) {
    // Список ПЗ может загрузить или изменить количество без смены его id.
    if (Object.values(state.openedTables).some(Boolean))
      await loadComplectation();

    return;
  }
  state.selectedOperation = null;
  state.markSelected = null;
  state.activeOperationPositionId = null;
  state.activeProductionTaskId = null;
  await initialize();
  // Открытые таблицы пересчитываем сразу; закрытые теряют прежний кеш.
  state.isComplectationLoaded = false;
  if (Object.values(state.openedTables).some(Boolean))
    await loadComplectation();
};

/**
 * Возвращает тип каталожной сущности для запроса списка ПЗ.
 */
const productionTaskEntityType = computed<EntityTypes | null>(() => {
  // Все поддерживаемые типы производственного пути совпадают с EntityTypes.
  if (state.typeIzd === ActionEntityTypes.product) return EntityTypes.product;
  if (state.typeIzd === ActionEntityTypes.detal) return EntityTypes.detal;
  if (state.typeIzd === ActionEntityTypes.cbed) return EntityTypes.cbed;

  // Неизвестный тип не передаем в API списка ПЗ.
  return null;
});

/**
 * Возвращает операцию для информационного блока и связанного процесса ПЗ.
 */
const displayedOperation = computed<IOperationPathHeaderOperation | null>(
  () => {
    const operations = state.fetchedAssembleTechProcess?.operations || [];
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

    // Для изменения исполнителя используем позицию подсвеченного ПЗ.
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

/**
 * Объединяет покупные и расходные позиции в таблицу «Материалы» из дизайна.
 */
const materialItems = computed(() => [
  // Сохраняем исходный порядок: сначала покупные, затем расходные позиции.
  ...stateComplectTable.pokMaterials,
  ...stateComplectTable.materials
]);

const unmountSelectOperation = operation => {
  if (!operation.id) return;

  state.markSelected = null;
  state.selectedOperation = operation;
};

/** Обновляет операции и данные выбранного ПЗ после изменения отметок. */
const unmountChangeOperations = async (
  newOperations: ModelOperation[]
): Promise<void> => {
  emits('unmount-change-options', newOperations);
  // Общий запрос техпроцесса не содержит обогащения выбранного ПЗ.
  await handleHeaderExecuterRefresh();
};

const unmountSelectMark = mark => {
  if (!mark.id) return;

  state.selectedOperation = null;
  state.markSelected = mark;
};

/** Обновляет все отображаемые блоки без сброса выбранного ПЗ. */
const handleClickRefresh = async (): Promise<void> => {
  await handleHeaderExecuterRefresh();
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
    // Единый endpoint комплектации загружается при первом раскрытии таблицы.
    void loadComplectation();
  }
};

const addMarkChild = () => {
  if (!state.selectedOperation?.id) return;
  refsOperationTable.value.addMark(state.selectedOperation);
  state.selectedOperation = null;
};

/**
 * Печатает прежнее представление производственного пути сборки.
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
    documentTitle: 'Производственный путь',
    font_size: '10pt',
    style: `
      @media print {
        * {
          overflow: visible !important;
          height: auto !important;
          max-height: none !important;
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
 * Преобразует тип сборки в тип, поддерживаемый таблицами комплектации.
 * @param type Тип сущности сборки.
 */
const getComplectationEntityType = (
  type: ActionEntityTypes
): IzdType.product | IzdType.cbed | IzdType.detal => {
  // Возвращаем соответствующий тип изделия или детали.
  if (type === ActionEntityTypes.product) return IzdType.product;
  if (type === ActionEntityTypes.detal) return IzdType.detal;

  // По умолчанию производственный путь сборки относится к СБ.
  return IzdType.cbed;
};

/**
 * Загружает основную сборку для отображения модального окна.
 *
 * @param productionTaskId ПЗ, относительно которого обогащаются операции.
 */
const loadAssemble = async (
  productionTaskId: number | null | undefined = state.selectedProductionTaskId
): Promise<boolean> => {
  const requestVersion = ++state.entityRequestVersion;
  // Сохраняем данные основной сущности до повторного запроса.
  const snapshot = {
    fetchedAssemble: state.fetchedAssemble,
    fetchedAssembleTechProcess: state.fetchedAssembleTechProcess,
    typeIzd: state.typeIzd
  };

  // Сбрасываем ошибку всего модального окна только перед основным запросом.
  state.isEntityFetchError = false;

  try {
    // Выполняем основной запрос, необходимый для отображения модального окна.
    const assemble = await assembleApi.fetchAssembleById(
      props.assembleId,
      productionTaskId
    );

    // Быстрое переключение ПЗ не позволяет позднему ответу заменить текущий путь.
    if (requestVersion !== state.entityRequestVersion) return false;

    if (!assemble) {
      // Пустой ответ основного запроса отображаем на все модальное окно.
      state.isEntityFetchError = true;
      return false;
    }

    // Заменяем основные данные модалки только после успешного ответа.
    state.typeIzd = assemble.type_izd as ActionEntityTypes;
    state.fetchedAssembleTechProcess = assemble?.cbed?.techProcesses || null;
    state.fetchedAssemble = assemble;
    return true;
  } catch (error) {
    if (requestVersion !== state.entityRequestVersion) return false;
    // Восстанавливаем основную сущность после ошибки запроса.
    state.fetchedAssemble = snapshot.fetchedAssemble;
    state.fetchedAssembleTechProcess = snapshot.fetchedAssembleTechProcess;
    state.typeIzd = snapshot.typeIzd;

    // Отмененный запрос не отображаем как ошибку модального окна.
    if (isAbortError(error)) return false;

    // Ошибка основного запроса скрывает содержимое всего модального окна.
    state.isEntityFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение API через общий helper.
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  }
};

/**
 * Загружает данные таблиц комплектации с отдельным состоянием ошибки.
 */
const loadComplectation = async (): Promise<boolean> => {
  // Сбрасываем ошибку только таблиц перед проверкой основной сущности.
  stateComplectTable.isFetchError = false;

  const entity = state.fetchedAssemble?.cbed || state.fetchedAssemble?.product;
  if (!entity || requiredQuantity.value === null) {
    // Отсутствие данных для запроса отображаем только внутри таблиц.
    stateComplectTable.isFetchError = true;
    return false;
  }

  // Показываем loader только внутри раскрытой дополнительной таблицы.
  const currentRequestVersion = ++state.complectationRequestVersion;
  state.isComplectationLoading = true;

  try {
    // Повторяем полную цепочку комплектации с актуальными параметрами сборки.
    const isLoaded = await initComplectationTable(
      getComplectationEntityType(state.typeIzd),
      entity,
      state.fetchedAssemble.collected,
      requiredQuantity.value,
      state.selectedProductionTaskId
    );

    if (currentRequestVersion !== state.complectationRequestVersion) {
      // Не применяем результат загрузки, завершившейся после закрытия модалки.
      return false;
    }

    // Успешные данные переиспользуются при открытии соседних аккордеонов.
    state.isComplectationLoaded = isLoaded;
    return isLoaded;
  } catch (error) {
    // Отмененный запрос не отображаем как ошибку таблиц.
    if (isAbortError(error)) return false;

    // Неожиданная ошибка цепочки относится только к таблицам комплектации.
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
 * Загружает основную сборку без преждевременной загрузки аккордеонов.
 */
const initialize = async (
  productionTaskId: number | null | undefined = state.selectedProductionTaskId
): Promise<void> => {
  const requestVersion = state.entityRequestVersion + 1;
  // Показываем loader на время полной инициализации модального окна.
  state.loader = true;

  try {
    // Дополнительные таблицы самостоятельно загрузятся при раскрытии.
    await loadAssemble(productionTaskId);
  } finally {
    // Гарантированно скрываем loader после завершения инициализации.
    if (requestVersion === state.entityRequestVersion) state.loader = false;
  }
};

/**
 * Перечитывает заголовок и открытую таблицу ПЗ после смены исполнителя.
 */
const handleHeaderExecuterRefresh = async (
  refreshProductionTasks = true
): Promise<void> => {
  // Список может изменить количество выбранного ПЗ или убрать удалённое задание.
  // После события самой таблицы её данные уже актуальны: повторный скелетон не нужен.
  if (refreshProductionTasks) await productionTasks.value?.refresh();
  await loadAssemble(state.selectedProductionTaskId);
  await additionalProcess.value?.refreshIfOpen();
  if (Object.values(state.openedTables).some(Boolean))
    await loadComplectation();
};

/** Перечитывает все связанные блоки после локального обновления операций. */
const handleAdditionalProcessExecuterRefresh = async (): Promise<void> => {
  await productionTasks.value?.refresh();
  await loadAssemble(state.selectedProductionTaskId);
  if (Object.values(state.openedTables).some(Boolean))
    await loadComplectation();
};

/**
 * Повторяет только запросы таблиц комплектации.
 */
const refreshComplectation = async (): Promise<void> => {
  // Повторяем только цепочку запросов таблиц комплектации.
  await loadComplectation();
};

const closeModal = (): void => {
  emits('unmount-close');
};

watch(
  () => props.open,
  async () => {
    if (!props.open) {
      // Полностью очищаем данные и ошибки после закрытия окна.
      resetComplectationTable();
      state.complectationRequestVersion += 1;
      state.isComplectationLoading = false;
      state.isComplectationLoaded = false;
      state.openedTables.cbeds = false;
      state.openedTables.detals = false;
      state.openedTables.materials = false;
      state.fetchedAssemble = null;
      state.entityRequestVersion += 1;
      state.selectedProductionTaskId = null;
      state.selectedProductionTaskQuantity = null;
      state.fetchedAssembleTechProcess = null;
      state.activeOperationPositionId = null;
      state.activeProductionTaskId = null;
      state.isEntityFetchError = false;
      return;
    }
    if (!props.assembleId) return closeModal();
    state.selectedProductionTaskId = props.productionTaskId || null;
    state.selectedProductionTaskQuantity = null;
    await initialize();
  },
  {
    // Адаптер операции может создать модалку уже с открытым состоянием.
    immediate: true
  }
);
const { startThisTour } = useTour(
  'modal-operation-path-tour',
  modalOperationPathTour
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
.table-end {
  margin-bottom: 100px;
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
.main-fb-modal-block {
  display: flex;
  flex-wrap: wrap;
  width: 100%;
  justify-content: space-between;
}
.main-fb-modal-block > p * {
  margin-left: 10px;
}
.fb-img-block {
  width: 100%;
  height: 300px;
}

.action-buttons {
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

:deep(.button-tooltip) {
  position: fixed !important;
  --hint-width: 235px;
  left: auto !important;
  transform: none !important;
  right: 100px;
}

.medium {
  height: 50px;
}

.modal-operatiin-path__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-operatiin-path__main > * {
  width: 100%;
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
