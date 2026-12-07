<template>
  <ModalRight
    v-bind="props"
    class="modal-deficit-for-object"
    data-tour-id="ModalDeficitForObject-Main"
    width="1536px"
    :is-error="state.isAssemblyFetchError"
    :loader="state.loader"
    :open="props.open && canViewDeficit"
    @unmount-close="unmountClose"
    @unmount-end-animation="unmountEndAnimation"
    @unmount-refresh="handleRefresh"
    @unmount-support="startThisTour"
    @unmount-unmounted="unmountUnmounted"
  >
    <template #title> Краткий дефицит на комплектацию </template>

    <template #default>
      <YButton
        v-permission-disabled="deficitViewPermission"
        class="modal-deficit-for-object__button modal-deficit-for-object__button_full"
        data-tour-id="ModalDeficitForObject-FullDeficitButton"
        size="small"
        type="outline"
        :data-testid="`${props.dataTestid}-ButtonFullDeficit`"
        @click="handleClickOnDeepDeficit"
      >
        Сформировать полный дефицит
      </YButton>

      <div
        ref="content"
        class="modal-deficit-for-object__content"
        :data-testid="`${props.dataTestid}-Content`"
      >
        <DeficitObjectTable
          class="modal-deficit-for-object__table"
          data-tour-prefix="ModalDeficitForObject"
          is-full
          :data-testid="`${props.dataTestid}-Content-DeficitObjectTable`"
          :is-fetch-error="state.isAssemblyFetchError"
          :item="state.izd"
          :selected-columns="selectedExcelColumns"
          @unmount-refresh="init"
        />

        <Accordion
          class="modal-deficit-for-object__accordion"
          title="Комплектация"
          open
          :data-testid="`${props.dataTestid}-Content-AccordionComplectation`"
          :type="AccordionTypeEnum.minor"
        >
          <DeficitComplectationTable
            data-tour-prefix="ModalDeficitForObject"
            :data-testid="`${props.dataTestid}-Content-AccordionComplectation-DeficitComplectationTable`"
            :is-fetch-error="
              state.isAssemblyFetchError || state.isComplectationFetchError
            "
            :items="stateComplectation.complectations"
            :selected-columns="selectedExcelColumns"
            @unmount-refresh="refreshComplectations"
          />
        </Accordion>
      </div>

      <ModalDeepDeficitForObject
        :assembly="state.assembly"
        :open="state.isShowDeepDeficitModal"
        @unmount-close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div
        class="modal-deficit-for-object__buttons"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <div
          aria-label="Действия с окном"
          class="modal-deficit-for-object__actions"
          role="group"
        >
          <YButton
            class="modal-deficit-for-object__button"
            data-tour-id="ModalDeficitForObject-CloseButton"
            size="medium"
            type="outline"
            :data-testid="`${props.dataTestid}-ButtonClose`"
            @click="unmountClose"
          >
            Закрыть
          </YButton>

          <YButton
            class="modal-deficit-for-object__button"
            data-tour-id="ModalDeficitForObject-RefreshButton"
            size="medium"
            type="primary"
            :data-testid="`${props.dataTestid}-ButtonRefresh`"
            @click="handleRefresh"
          >
            Обновить
          </YButton>
        </div>

        <div
          aria-label="Печать и экспорт"
          class="modal-deficit-for-object__exports"
          role="group"
        >
          <HtmlTablePrintControl
            button-size="medium"
            class="modal-deficit-for-object__button"
            data-tour-id="ModalDeficitForObject-PrintButton"
            print-target=".modal-deficit-for-object__content"
            selection-key="components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject:print"
            type="outline"
            right-modal
            :column-definitions="excelColumnDefinitions"
            :data-testid="`${props.dataTestid}-ButtonPrintDeficit`"
            :disabled="excelDisabled"
            :print-action="handleClickPrint"
          />

          <TableExcelExportControl
            v-if="props.open"
            button-size="medium"
            button-type="outline"
            data-tour-id="ModalDeficitForObject-ExcelExport"
            disabled-reason="Сначала загрузите таблицы дефицита"
            selection-key="components/Sclad/Complect/ModalsDeficit/ModalDeficitForObject:excel"
            right-modal
            :column-definitions="excelColumnDefinitions"
            :create-request="createExcelRequest"
            :data-testid="`${props.dataTestid}-ExcelExport`"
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
import DeficitComplectationTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitComplectationTable.vue';
import DeficitObjectTable from '@/components/Sclad/Complect/ModalsDeficit/DeficitObjectTable.vue';
import useDeficitComplectation from '@/components/Sclad/Complect/ModalsDeficit/extensions/use-deficit-complectation';
import {
  IActualShipmentSource,
  IDeficitObjectItem,
  IModalDeficitForObjectProps
} from '@/components/Sclad/Complect/ModalsDeficit/interface';
import ModalDeepDeficitForObject from '@/components/Sclad/Complect/ModalsDeficit/ModalDeepDeficitForObject.vue';
import useAssemble from '@/api/assemble';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import ModalRight from '@/UI/ModalRight.vue';
import { useTour } from '@/extensions/use-tour';
import { isAbortError, showMessage } from '@/utils';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { IzdType, ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateAssemblyDeficitExcelExportSchema,
  ExcelExportReportType,
  getDeficitModalExcelColumnDefinitions
} from '@pksep/zod-shared';
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { getDeficitViewPermission } from '@/utils/permissions/permission-policies';
import { modalDeficitForObjectTour } from './modal-deficit-for-object.tour';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { isClientError } from '@pksep/reqi';

defineOptions({
  name: 'ModalDeficitForObject'
});

const assembleApi = useAssemble();
const {
  setComplectations,
  state: stateComplectation,
  resetComplectations
} = useDeficitComplectation();

const props = withDefaults(defineProps<IModalDeficitForObjectProps>(), {
  dataTestid: 'ModalDeficitForObject'
});
const emit = defineEmits<IYModalEmit>();
const permissionsStore = usePermissionsStore();
/** Проверяет дефицит выбранной сущности, а не доступ к её базе. */
const deficitViewPermission = computed(() =>
  getDeficitViewPermission(props.entityType)
);
const canViewDeficit = computed(() =>
  permissionsStore.canRequirement(deficitViewPermission.value)
);
const { startThisTour } = useTour(
  'modal-deficit-for-object',
  modalDeficitForObjectTour
);

const state = reactive<{
  loader: boolean;
  assembly: ModelAssemble | null;
  izd: IDeficitObjectItem | null;
  isShowDeepDeficitModal: boolean;
  isAssemblyFetchError: boolean;
  isComplectationFetchError: boolean;
}>({
  loader: false,
  assembly: null,
  izd: null,
  isShowDeepDeficitModal: false,
  isAssemblyFetchError: false,
  isComplectationFetchError: false
});

const contentRef = useTemplateRef('content');

const unmountClose = () => emit('unmount-close');
const unmountEndAnimation = () => emit('unmount-end-animation');
const unmountUnmounted = () => emit('unmount-unmounted');

const unmountCloseModal = (): void => {
  state.isShowDeepDeficitModal = false;
};

/** Повторно проверяет доступ перед переходом к полному дефициту. */
const handleClickOnDeepDeficit = (): void => {
  if (!canViewDeficit.value) return;
  state.isShowDeepDeficitModal = true;
};

/**
 * Печатает прежнее представление краткого дефицита.
 */
const handleClickPrint = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  if (!contentRef.value) return;

  await printTableSafely({
    columnSelection,
    printable: contentRef.value,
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
          zoom: 0.62 !important;
        }
      }
    `
  });
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const excelColumnDefinitions = getDeficitModalExcelColumnDefinitions(false);
const excelDisabled = computed(
  () =>
    state.loader ||
    state.isAssemblyFetchError ||
    state.isComplectationFetchError ||
    !state.assembly?.id
);
const createExcelRequest = (columns: string[]) =>
  CreateAssemblyDeficitExcelExportSchema.parse({
    reportType: ExcelExportReportType.assemblyDeficit,
    columns,
    filters: { assemblyId: state.assembly?.id, deep: false }
  });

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

const handleRefresh = async (): Promise<void> => {
  // Повторяем загрузку без предварительной очистки текущих таблиц.
  await init();
};

/**
 * Загружает основную сборку для таблицы объекта дефицита.
 */
const loadAssembly = async (): Promise<boolean> => {
  // Сохраняем текущую сборку и строку объекта до повторного запроса.
  const snapshot = {
    assembly: state.assembly,
    izd: state.izd
  };

  // Сбрасываем ошибку только запроса основной сборки.
  state.isAssemblyFetchError = false;

  try {
    // Получаем комплектацию по текущему идентификатору модального окна.
    const assembly = await assembleApi.fetchAssembleById(props.assembleId);

    // Пустой ответ считаем ошибкой и сохраняем предыдущие данные.
    if (!assembly) {
      state.isAssemblyFetchError = true;
      return false;
    }

    // Обновляем сборку и производную строку только после успешного ответа.
    state.assembly = assembly;
    setIzd();
    return true;
  } catch (error) {
    // Возвращаем данные к состоянию до неудачного запроса.
    state.assembly = snapshot.assembly;
    state.izd = snapshot.izd;

    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return false;

    // Устанавливаем ошибку только основной сборки.
    state.isAssemblyFetchError = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  }
};

/**
 * Загружает отдельную таблицу дефицита комплектации.
 */
const loadComplectations = async (): Promise<boolean> => {
  // Не выполняем запросы комплектации без загруженной сборки.
  if (!state.assembly) return false;

  // Сохраняем текущее состояние таблицы для восстановления при ошибке.
  const snapshot = {
    assembly: stateComplectation.assembly,
    complectations: stateComplectation.complectations,
    leftToDo: stateComplectation.leftToDo
  };

  // Сбрасываем ошибку только таблицы комплектации.
  state.isComplectationFetchError = false;

  try {
    // Очищаем рабочий массив, пока общий loader скрывает таблицу.
    resetComplectations();

    // Повторяем исходную цепочку запросов с текущей сборкой.
    await setComplectations(state.assembly);
    return true;
  } catch (error) {
    // Восстанавливаем предыдущие строки после частичной ошибки.
    stateComplectation.assembly = snapshot.assembly;
    stateComplectation.complectations = snapshot.complectations;
    stateComplectation.leftToDo = snapshot.leftToDo;

    // Отмененный запрос не должен отображаться как ошибка таблицы.
    if (isAbortError(error)) return false;

    // Устанавливаем ошибку только таблицы комплектации.
    state.isComplectationFetchError = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return false;
    }

    throw error;
  }
};

/**
 * Повторяет только запросы таблицы комплектации после ошибки.
 */
const refreshComplectations = async (): Promise<void> => {
  // Ошибка основной сборки требует повторить полную инициализацию.
  if (state.isAssemblyFetchError) {
    await init();
    return;
  }

  // Показываем loader на время повторной загрузки комплектации.
  state.loader = true;

  try {
    await loadComplectations();
  } finally {
    // Гарантированно скрываем loader после завершения refresh.
    state.loader = false;
  }
};

/**
 * Инициализирует таблицу объекта и таблицу комплектации.
 */
const init = async (): Promise<void> => {
  if (!canViewDeficit.value) return;
  // Не запускаем загрузку без идентификатора сборки.
  if (!props.assembleId) return;

  // Показываем общий loader на время первоначальной загрузки.
  state.loader = true;

  try {
    // Загружаем основную сборку и прекращаем цепочку при ошибке.
    if (!(await loadAssembly())) return;

    // Независимо загружаем таблицу комплектации.
    await loadComplectations();
  } finally {
    // Гарантированно скрываем loader после завершения инициализации.
    state.loader = false;
  }
};

const reset = (): void => {
  state.assembly = null;
  state.izd = null;
  state.isAssemblyFetchError = false;
  state.isComplectationFetchError = false;
  resetComplectations();
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      await init();
    } else {
      state.loader = false;
      reset();
    }
  }
);
</script>

<style scoped>
.modal-deficit-for-object__content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-deficit-for-object__buttons {
  display: grid;
  /* Свободные колонки сохраняют центр действий и место для экспорта справа. */
  grid-template-columns: minmax(0, 1fr) auto minmax(max-content, 1fr);
  align-items: center;
  gap: 20px;
}

.modal-deficit-for-object__actions,
.modal-deficit-for-object__exports {
  display: flex;
  align-items: center;
  gap: 20px;
}

.modal-deficit-for-object__actions {
  grid-column: 2;
  justify-self: center;
}

.modal-deficit-for-object__exports {
  grid-column: 3;
  justify-self: end;
}

.modal-deficit-for-object__buttons :deep(.button-yui-kit) {
  box-sizing: border-box;
  flex-shrink: 0;
  height: 50px;
  min-height: 50px;
  padding-block: 0;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .modal-deficit-for-object__buttons {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
}

button.modal-deficit-for-object__button {
  gap: 10px;
}

.modal-deficit-for-object__button_full {
  align-self: flex-start;
}

:deep(button.modal-deficit-for-object__button span) {
  display: flex;
}
</style>
