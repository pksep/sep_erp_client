<template>
  <ModalRight
    class="modal-tech-process"
    width="954px"
    :data-testid="props.dataTestid"
    :data-tour-id="props.open ? 'ModalTechProcess-Main' : undefined"
    :is-error="state.isFetchError"
    :loader="state.loader"
    :open="props.open"
    @unmount-close="closeModal"
    @unmount-refresh="initializeModal"
  >
    <BaseTitle
      class="modal-tech-process__title"
      data-tour-id="ModalTechProcess-Heading"
      :data-testid="`${props.dataTestid}-Heading`"
      @unmount-support="startThisTour"
    >
      Технологический процесс
    </BaseTitle>
    <section
      class="modal-tech-process__table"
      :data-testid="`${props.dataTestid}-Table-Section`"
    >
      <YTable
        id="operation-table"
        ref="table"
        class="table-yui-kit modal-tech-process__operations-table"
        :class="{
          'production-queue-drag-enabled': state.isCanUpdatedTechProcess
        }"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <template #head>
          <YHeadTableRow
            class="table-yui-kit__tr"
            :data-testid="`${props.dataTestid}-Thead-TableRow`"
          >
            <YTableTh
              class="table-yui-kit__th colored"
              data-tour-id="ModalTechProcess-Column-Stolbec1-1"
              width="34"
              :data-testid="`${props.dataTestid}-Thead-DragAndDrop`"
            />
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="number"
              data-tour-id="ModalTechProcess-Column-Element-2"
              width="40"
              :class="{ 'selected-th': selectedExcelColumns.has('number') }"
              :data-testid="`${props.dataTestid}-Thead-Number`"
            >
              №
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="operation"
              data-tour-id="ModalTechProcess-Column-NaimenovanieOperacii-3"
              width="180"
              :class="{ 'selected-th': selectedExcelColumns.has('operation') }"
              :data-testid="`${props.dataTestid}-Thead-NameOperation`"
            >
              Наименование операции
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored modal-tech-process__th_time"
              data-excel-column="preTime"
              data-tour-id="ModalTechProcess-Column-PodgotovitelnoeVremyaNM-4"
              width="80"
              :class="{ 'selected-th': selectedExcelColumns.has('preTime') }"
              :data-testid="`${props.dataTestid}-Thead-PreTime`"
            >
              Подготовительное время, н.м.
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored modal-tech-process__th_time"
              data-excel-column="helperTime"
              data-tour-id="ModalTechProcess-Column-VspomogatelnoeVremyaNM-5"
              width="80"
              :class="{ 'selected-th': selectedExcelColumns.has('helperTime') }"
              :data-testid="`${props.dataTestid}-Thead-HelperTime`"
            >
              Вспомогательное время, н.м.
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored modal-tech-process__th_time"
              data-excel-column="mainTime"
              data-tour-id="ModalTechProcess-Column-OsnovnoeVremyaNM-6"
              width="80"
              :class="{ 'selected-th': selectedExcelColumns.has('mainTime') }"
              :data-testid="`${props.dataTestid}-Thead-MainTime`"
            >
              Основное время, н.м.
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="equipment"
              data-tour-id="ModalTechProcess-Column-TrebuemoeOborudovanie-7"
              width="100"
              :class="{ 'selected-th': selectedExcelColumns.has('equipment') }"
              :data-testid="`${props.dataTestid}-Thead-RequiredEquipment`"
            >
              Требуемое оборудование
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="instrument"
              data-tour-id="ModalTechProcess-Column-TrebuemyiInstrument-8"
              width="100"
              :class="{ 'selected-th': selectedExcelColumns.has('instrument') }"
              :data-testid="`${props.dataTestid}-Thead-RequiredInstrument`"
            >
              Требуемый инструмент
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="tooling"
              data-tour-id="ModalTechProcess-Column-Osnastka-9"
              width="100"
              :class="{ 'selected-th': selectedExcelColumns.has('tooling') }"
              :data-testid="`${props.dataTestid}-Thead-InstrumentOsn`"
            >
              Оснастка
            </YTableTh>
            <YTableTh
              class="table-yui-kit__th colored"
              data-excel-column="measuringInstrument"
              data-tour-id="ModalTechProcess-Column-MeritelnyiInstrument-10"
              width="100"
              :class="{
                'selected-th': selectedExcelColumns.has('measuringInstrument')
              }"
              :data-testid="`${props.dataTestid}-Thead-InstrumentMer`"
            >
              Мерительный инструмент
            </YTableTh>
          </YHeadTableRow>
        </template>

        <template #body-group>
          <Draggable
            v-bind="productionQueueDragOptions"
            class="table-yui-kit__body"
            group="operations"
            handle=".drag-handle_active"
            item-key="id"
            tag="tbody"
            :data-testid="`${props.dataTestid}-Tbody`"
            :list="state.operations"
            :move="checkMove"
            @end="stopQueueDrag"
            @start="startQueueDrag"
            @unchoose="stopQueueDrag"
          >
            <template #item="{ element: operation, index: inx }">
              <YTableRow
                :class="[
                  'table-yui-kit__tr',
                  { active: state.selectedOperation?.id === operation.id }
                ]"
                :data-testid="`${props.dataTestid}-Tbody-TableRow${operation.id}`"
                @click="() => handleSelect(operation)"
              >
                <YTableTd
                  class="table-yui-kit__td table-yui-kit__td_no-eclipse center drag-handle"
                  :class="{
                    'drag-handle_active': state.isCanUpdatedTechProcess
                  }"
                  :data-testid="`${props.dataTestid}-Tbody-DragAndDrop${operation.id}`"
                >
                  <div class="drag-handle__content">
                    <YIcon color="var(--text-disabled)" name="move" />
                  </div>
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-Number${operation.id}`"
                >
                  {{ inx + 1 }}
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td"
                  :data-testid="`${props.dataTestid}-Tbody-NameOperation${operation.id}`"
                >
                  {{ operation.full_name }}
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-PreTime${operation.id}`"
                >
                  {{ operation.preTime }}
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-HelperTime${operation.id}`"
                >
                  {{ operation.helperTime }}
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td center"
                  :data-testid="`${props.dataTestid}-Tbody-MainTime${operation.id}`"
                >
                  {{ operation.mainTime }}
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-RequiredEquipment${operation.id}`"
                >
                  <div
                    v-if="operation.eqList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-RequiredEquipment-List${operation.id}`"
                  >
                    <p
                      v-for="attachment in JSON.parse(operation.eqList)"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-RequiredEquipment${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.equipment
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-RequiredInstrument`"
                >
                  <div
                    v-if="operation.instrumentList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-RequiredInstrument${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(operation.instrumentList)"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-RequiredEquipment${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-InstrumentOsn${operation.id}`"
                >
                  <div
                    v-if="operation.instrumentOsnList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-InstrumentOsn${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(
                        operation.instrumentOsnList
                      )"
                      :key="attachment.id"
                      class="attachment_link"
                      :data-testid="`${props.dataTestid}-InstrumentOsn${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </YTableTd>
                <YTableTd
                  class="table-yui-kit__td align-start"
                  :data-testid="`${props.dataTestid}-Tbody-InstrumentMer${operation.id}`"
                >
                  <div
                    v-if="operation.instrumentMerList"
                    class="attachment_links"
                    :data-testid="`${props.dataTestid}-InstrumentMer${operation.id}-List`"
                  >
                    <p
                      v-for="attachment in JSON.parse(
                        operation.instrumentMerList
                      )"
                      :key="attachment.id"
                      :data-testid="`${props.dataTestid}-InstrumentMer${operation.id}-Paragraph${attachment.id}`"
                      @click.stop="
                        openItemModal(
                          attachment.id,
                          ActionEntityTypes.instrument
                        )
                      "
                    >
                      {{ attachment.name }}
                    </p>
                  </div>
                </YTableTd>
              </YTableRow>
            </template>
          </Draggable>
        </template>
      </YTable>

      <div
        class="modal-tech-process__table-btns"
        :data-testid="`${props.dataTestid}-Buttons`"
      >
        <YButton
          data-tour-id="ModalTechProcess-Button-DobavitOperaciyu-1"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonCreate`"
          :disabled="!state.isCanUpdatedTechProcess"
          @click="openCreateInformation"
        >
          <template #left-icon>
            <YIcon height="16" name="plus" width="16" />
          </template>
          Добавить операцию
        </YButton>

        <YButton
          data-tour-id="ModalTechProcess-Button-Redaktirovat-2"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonUpdate`"
          :disabled="!state.selectedOperation?.id"
          @click="openUpdateInformation"
        >
          <template #left-icon>
            <YIcon height="16" name="editing" width="16" />
          </template>
          Редактировать
        </YButton>

        <YButton
          v-permission-disabled="SETTINGS_OPERATIONS_PERMISSIONS.archive"
          data-tour-id="ModalTechProcess-Button-Arhiv-3"
          size="small"
          :data-testid="`${props.dataTestid}-Buttons-ButtonUpdate`"
          :disabled="
            !state.selectedOperation?.id ||
            !state.isCanUpdatedTechProcess ||
            (state.selectedOperation?.idx === 1 &&
              props.entityType !== IzdType.detal)
          "
          @click="state.banDialogOpen = true"
        >
          <template #left-icon>
            <YIcon height="16" name="archive" width="16" />
          </template>
          Архив
        </YButton>
      </div>

      <div
        v-if="!state.isCanUpdatedTechProcess"
        class="modal-tech-process__attention"
        data-tour-id="ModalTechProcess-UpdateRestriction"
      >
        Вы не можете менять технологический процесс, если
        {{ nameEntity }} находится в ПЗ
      </div>
    </section>

    <section
      class="modal-tech-process__documents"
      :data-testid="`${props.dataTestid}-Documents-Section`"
    >
      <div
        v-if="state.documents?.length"
        class="modal-tech-process__documents-media"
        :data-testid="`${props.dataTestid}-Documents-Media`"
      >
        <h4
          class="modal-tech-process__heading"
          data-tour-id="ModalTechProcess-Media"
          :data-testid="`${props.dataTestid}-Media-Title`"
        >
          Медиа файлы
        </h4>
        <AttachFileComponent
          v-model="state.documents"
          :data-testid="`${props.dataTestid}-AttachFile`"
        />
      </div>
      <div
        class="modal-tech-process__textarea"
        :data-testid="`${props.dataTestid}-Textarea`"
      >
        <h4
          class="modal-tech-process__heading"
          :data-testid="`${props.dataTestid}-Textarea-Title`"
        >
          Описание/Примечание
        </h4>
        <YTextarea
          v-model="state.description"
          class="secondary"
          data-tour-id="ModalTechProcess-Field-VveditePrimechanie-1"
          maxlength="250"
          placeholder="Введите примечание"
          :data-testid="`${props.dataTestid}-Textarea`"
        />
        <YButton
          data-tour-id="ModalTechProcess-Button-IstoriyaIzmenenii-4"
          size="small"
          type="outline"
          :data-testid="`${props.dataTestid}-ButtonHistory`"
          @click="openHistory"
          >История изменений</YButton
        >
      </div>
    </section>

    <template #bottom>
      <div
        class="modal-tech-process__section-btns"
        :data-testid="`${props.dataTestid}-Section-Buttons`"
      >
        <div class="modal-tech-process__btns-section"></div>

        <div class="modal-tech-process__btns-section">
          <YButton
            data-tour-id="ModalTechProcess-Button-Otmenit-5"
            type="outline"
            :data-testid="`${props.dataTestid}-Button-Cancel`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            v-permission-disabled="
              getCatalogEntityUpdatePermission(props.entityType)
            "
            data-tour-id="ModalTechProcess-Button-Sohranit-6"
            :data-testid="`${props.dataTestid}-Button-Save`"
            @click="saveTechProcess"
          >
            Сохранить
          </YButton>
        </div>

        <div class="modal-tech-process__btns-section">
          <HtmlTablePrintControl
            button-size="medium"
            class="print-button"
            data-tour-id="ModalTechProcess-Button-Pechat-7"
            print-target="#operation-table"
            selection-key="components/BaseDetal/ModalTechProcess:print"
            type="outline"
            right-modal
            :column-definitions="TechProcessExcelExportColumnDefinitions"
            :data-testid="`${props.dataTestid}-Button-Print`"
            :disabled="Boolean(excelDisabledReason)"
            :print-action="printPage"
          />

          <TableExcelExportControl
            v-if="props.open"
            button-size="medium"
            button-type="outline"
            data-tour-id="ModalTechProcess-Button-ExcelExport"
            selection-key="components/BaseDetal/ModalTechProcess:excel"
            right-modal
            :column-definitions="TechProcessExcelExportColumnDefinitions"
            :create-request="createExcelRequest"
            :data-testid="`${props.dataTestid}-ExcelExport`"
            :disabled="Boolean(excelDisabledReason)"
            :disabled-reason="excelDisabledReason"
            @selection-change="selectedExcelColumns = $event"
          />
        </div>
      </div>
    </template>

    <ModalInstrumentInformation
      :id="state.showItemId"
      :data-testid="`${props.dataTestid}-ModalInstrumentInformation`"
      :open="state.isShowInstrumentInformation"
      @unmount-close="unmountCloseModal"
    />

    <ModalInformation
      :id="state.showItemId"
      :data-testid="`${props.dataTestid}-ModalInformation`"
      :open="state.isShowEquipmentModal"
      @unmount-close="unmountCloseModal"
    />

    <ModalAddOperation
      :data-testid="`${props.dataTestid}-ModalAddOperation`"
      :entity-type="props.entityType"
      :is-can-update-tech-process="state.isCanUpdatedTechProcess"
      :open="state.operationShow"
      :operation="state.selectedOperation"
      :tech-process-id="techProcessId"
      @unmount-close="unmountCloseModal"
      @unmount-save="unmountSaveOperation"
    />

    <ModalHistoryAction
      :data-testid="`${props.dataTestid}-ModalHistoryAction`"
      :entity-id="props.techProcessId"
      :name="[]"
      :open="state.historyShow"
      :type="ActionEntityTypes.tech_process"
      @unmount-close="unmountCloseModal"
    />

    <ModalConfirm
      :open="state.banDialogOpen"
      @unmount-close="unmountCloseModal"
      @unmount-confirm="banned"
    >
      <template #title>Архив</template>

      <template #default>
        Вы уверены, что хотите перенести в архив “{{
          state.selectedOperation?.full_name
        }}”?
      </template>
    </ModalConfirm>

    <ModalConfirm
      :open="state.isShowConfirm"
      @unmount-close="unmountCloseModal"
      @unmount-confirm="unmountConfirmClose"
      @unmount-end-animation="unmountEndAnimationConfirm"
    >
      Изменения не будут применены, продолжить?
    </ModalConfirm>
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { useTour } from '@/extensions/use-tour';
import { modalTechProcessTour } from './modal-tech-process.tour';
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на кнопок Технологический процесс
 */

import { isAbortError, showMessage } from '@/utils/';
import { isEmpty, isEqual } from 'lodash';
import {
  ActionEntityTypes,
  IzdType,
  ModelOperation,
  ModelTechProcess
} from '@pksep/zod-shared';
import Draggable from 'vuedraggable';
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import { Table } from '@pksep/yui';
import { useProductionQueueDrag } from '@/components/ProductionTask/composables/use-production-queue-drag';
import {
  IModalTechProcessEmit,
  IModalTechProcessProps
} from '@/components/BaseDetal/interfaces/interfaces';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction';
import AttachFileComponent from '@/components/FileBase/AttachFileComponent.vue';
import ModalAddOperation from '@/components/BaseDetal/ModalAddOperation.vue';
import ModalConfirm from '@/UI/ModalConfirm.vue';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import {
  CreateTechProcessExcelExportSchema,
  ExcelExportReportType,
  TechProcessExcelExportColumnDefinitions
} from '@pksep/zod-shared';
import ModalInstrumentInformation from '@/components/Instrument/ModalInstrumentInformation.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { isClientError } from '@pksep/reqi';
import useTechProcess from '@/api/tech-process';
import useOperation from '@/api/operation';
import ModalRight from '@/UI/ModalRight.vue';
import {
  getCatalogEntityUpdatePermission,
  SETTINGS_OPERATIONS_PERMISSIONS
} from '@/utils/permissions/permission-policies';

type typeOfItem = ActionEntityTypes | null;

const { fetchGetTechProcess, fetchCreateOrUpdatedTechProcess } =
  useTechProcess();
const { fetchBanOperation } = useOperation();

const emits = defineEmits<IModalTechProcessEmit>();

const props = withDefaults(defineProps<IModalTechProcessProps>(), {
  dataTestid: 'ModalTechProcess'
});

const state = reactive({
  operationShow: false,
  historyShow: false,
  isShowConfirm: false,
  hasAccessToCloseConfirm: false,
  banDialogOpen: false,
  openModal: false,
  isShowInstrumentInformation: false,
  isShowEquipmentModal: false,
  showItemId: null,
  showItemType: null as typeOfItem,
  formData: null,
  selectedOperation: null,
  description: '',
  initialDescription: '',
  documents: props.documents,
  operations: [] as ModelOperation[],
  initialOperations: [] as ModelOperation[],
  isCanUpdatedTechProcess: false,
  loader: false,
  isFetchError: false
});

const tableRef = useTemplateRef<InstanceType<typeof Table>>('table');

const { productionQueueDragOptions, startQueueDrag, stopQueueDrag } =
  useProductionQueueDrag(
    () => tableRef.value?.scrollWrapperRef?.slotRef,
    () => props.open && state.isCanUpdatedTechProcess && !state.loader
  );

const nameEntity = computed(() => {
  switch (props.entityType) {
    case IzdType.product:
      return 'изделие';

    case IzdType.cbed:
      return 'сборка';

    case IzdType.detal:
      return 'деталь';

    default:
      return 'изделие';
  }
});

/**
 * Обрабатывает вызов emit внутри modalAddOperation unmount-save
 *
 * Добавляет в список новую операцию или обновляет старую
 * @param operation
 */
const unmountSaveOperation = (operation: ModelOperation): void => {
  // Ищем существующую операцию
  const oldOperation = state.operations.find(
    existOperation => existOperation.id === operation.id
  );

  // Если существует операция, то обновляем
  if (oldOperation) {
    // Обновляем операцию в рабочем локальном списке.
    Object.assign(oldOperation, operation);

    // Синхронизируем локальный исходный список после сохранения операции.
    const initialOperation = state.initialOperations.find(
      existOperation => existOperation.id === operation.id
    );

    if (initialOperation) Object.assign(initialOperation, operation);
  } else {
    // Добавляем созданную на сервере операцию в исходный локальный список.
    state.initialOperations.push(operation);
    // Добавляем созданную операцию в отображаемый список.
    state.operations.push(operation);
  }
};

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowConfirm = false;
  state.isShowInstrumentInformation = false;
  state.isShowEquipmentModal = false;
  state.historyShow = false;
  state.operationShow = false;
  state.banDialogOpen = false;
  state.showItemId = null;
  state.showItemType = null;
};

const unmountConfirmClose = (): void => {
  state.hasAccessToCloseConfirm = true;
  unmountCloseModal();
};

const unmountEndAnimationConfirm = (): void => {
  if (state.hasAccessToCloseConfirm) emits('unmount-close');
  state.hasAccessToCloseConfirm = false;
};

const openItemModal = (id: number, type: ActionEntityTypes) => {
  state.showItemId = id;
  state.showItemType = type;

  if (state.showItemType === ActionEntityTypes.instrument) {
    state.isShowInstrumentInformation = true;
  } else {
    state.isShowEquipmentModal = true;
  }
};

const handleSelect = (operation: ModelOperation) => {
  state.selectedOperation =
    operation.id === state.selectedOperation?.id ? null : operation;
};

const openCreateInformation = (): void => {
  state.selectedOperation = null;
  state.operationShow = true;
};

const openUpdateInformation = (): void => {
  state.operationShow = true;
};

const openHistory = (): void => {
  state.historyShow = true;
};

/** Закрывает модальное окно или запрашивает подтверждение изменений. */
const closeModal = (): void => {
  // Получаем исходный порядок операций из локального состояния компонента.
  const arrIdsInitial = state.initialOperations.map(operation => operation.id);
  // Получаем текущий порядок отображаемых операций.
  const newIdsInitial = state.operations.map(operation => operation.id);

  // Проверяем изменение порядка операций.
  const isChangeOrder = !isEqual(arrIdsInitial, newIdsInitial);
  // Проверяем изменение описания технологического процесса.
  const isChangeDescription = state.description !== state.initialDescription;

  if (isChangeOrder || isChangeDescription) {
    // Показываем подтверждение закрытия при несохранённых изменениях.
    state.isShowConfirm = true;
    return;
  }

  // Закрываем модальное окно без подтверждения при отсутствии изменений.
  emits('unmount-close');
};

const saveTechProcess = async () => {
  if (isEmpty(state.operations))
    return showMessage(
      '',
      'Добавьте операции чтобы сохранить Тех Процесс',
      'w'
    );

  const res = await createTechProcess();
  if (res) {
    showMessage('', 'Удалось обновить Технологический процесс', 's');
  } else {
    showMessage('', 'Не удалось обновить Технологический процесс', 'e');
  }

  emits('unmount-close');
};

/** Создаёт или обновляет технологический процесс через API. */
const createTechProcess = async (): Promise<ModelTechProcess> => {
  // Создаём новый набор данных для текущего запроса.
  if (!state.formData) state.formData = new FormData();
  // Добавляем локальный список операций технологического процесса.
  state.formData.append('operationList', JSON.stringify(state.operations));

  // Добавляем текущее описание технологического процесса.
  state.formData.append('description', state.description);

  // Передаём идентификатор при обновлении существующего техпроцесса.
  if (props.techProcessId) state.formData.append('id', props.techProcessId);

  if (props.entityId && props.entityType) {
    // Связываем новый технологический процесс с выбранной сущностью.
    state.formData.append('izd_type', props.entityType);
    state.formData.append('izd_id', props.entityId);
  }

  try {
    // Отправляем сформированные локальные данные напрямую через API.
    const techProcess = await fetchCreateOrUpdatedTechProcess(state.formData);

    if (techProcess) {
      // Передаём успешно сохранённый техпроцесс родительскому компоненту.
      emits('unmount-save', techProcess);
    }

    // Возвращаем результат вызывающему сценарию открытия или сохранения.
    return techProcess;
  } finally {
    // Очищаем FormData, чтобы refresh не дублировал поля прошлого запроса.
    state.formData = null;
  }
};

/**
 * Обрабатывает вызов emit внутри modalBanOperation подтверждения
 *
 * Отправляет запрос на архивацию выбранной операции
 */
const banned = async (): Promise<void> => {
  if (!state.selectedOperation) return;
  try {
    // Запрос на архивацию
    await fetchBanOperation(state.selectedOperation.id);

    // Убираем операцию из списка
    state.operations = state.operations.filter(
      operation => operation.id !== state.selectedOperation.id
    );

    // обнуляем выбранную операцию
    state.selectedOperation = null;
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    // Закрываем модальное окно подтверждения
    state.banDialogOpen = false;
  }
};

const selectedExcelColumns = ref<Set<string>>(new Set());
const excelDisabledReason = computed(() => {
  if (state.loader || state.isFetchError || !props.techProcessId)
    return 'Сначала загрузите сохранённый технологический процесс';
  if (
    !isEqual(
      state.operations,
      [...state.initialOperations].sort((a, b) => a.idx - b.idx)
    )
  )
    return 'Сохраните изменения операций перед экспортом';
  return '';
});
const createExcelRequest = (columns: string[]) =>
  CreateTechProcessExcelExportSchema.parse({
    reportType: ExcelExportReportType.techProcessOperations,
    columns,
    filters: { techProcessId: props.techProcessId }
  });

/** Печатает таблицу технологического процесса в прежнем формате. */
const printPage = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  await printTableSafely({
    columnSelection,
    printable: 'operation-table',
    type: 'html',
    targetStyles: ['*'],
    documentTitle: 'Технологический процесс',
    font_size: '10pt'
  });
};

const checkMove = ({ draggedContext, relatedContext }) => {
  if (props.entityType === IzdType.detal) return true;
  const draggedIndex = draggedContext.index;
  const targetIndex = relatedContext.index;

  return draggedIndex !== 0 && targetIndex !== 0;
};

/** Загружает технологический процесс в локальное состояние компонента. */
const updateVarilables = async (): Promise<boolean> => {
  // Запрашиваем технологический процесс напрямую через API.
  const techProcess = await fetchGetTechProcess(props.techProcessId);

  if (!techProcess) {
    // Сообщаем вызывающему коду о пустом ответе основного запроса.
    return false;
  }

  // Сохраняем доступность редактирования технологического процесса.
  state.isCanUpdatedTechProcess = techProcess.isCanUpdated;
  // Сохраняем исходный список операций локально в рамках модального окна.
  state.initialOperations = techProcess.operations ?? [];
  // Сохраняем исходное и текущее описание технологического процесса.
  state.description = techProcess.description;
  state.initialDescription = techProcess.description;

  // Подтверждаем успешную загрузку основного запроса.
  return true;
};

/**
 * Получает операции, копирует и сортирует по порядку idx
 */
const setOperationsList = (): void => {
  // Создаём независимую копию локального исходного списка операций.
  const originOperations = JSON.parse(
    JSON.stringify(state.initialOperations)
  ) as ModelOperation[];

  // Сортируем отображаемые операции по сохранённому порядку.
  const sortedOperations = originOperations.sort((a, b) => a.idx - b.idx);

  // Записываем отсортированный список в локальное состояние таблицы.
  state.operations = sortedOperations;
};

/** Сбрасывает локальное состояние технологического процесса. */
const reset = (): void => {
  // Закрываем вложенные модальные окна и сбрасываем служебные флаги.
  state.operationShow = false;
  state.historyShow = false;
  state.banDialogOpen = false;
  state.openModal = false;
  state.isShowInstrumentInformation = false;
  state.showItemId = null;
  state.showItemType = null;
  state.formData = null;
  state.selectedOperation = null;
  state.description = '';
  state.documents = props.documents;
  state.operations = [];
  state.initialOperations = [];
  state.isCanUpdatedTechProcess = false;
  state.isFetchError = false;
};

/** Выполняет основной запрос при открытии или обновлении модального окна. */
const initializeModal = async (): Promise<void> => {
  // Сбрасываем предыдущую ошибку перед повторной загрузкой.
  state.isFetchError = false;
  // Показываем loader на время основного запроса модального окна.
  state.loader = true;

  try {
    if (props.techProcessId) {
      // Загружаем существующий технологический процесс через API.
      const isLoaded = await updateVarilables();

      if (!isLoaded) {
        // Пустой ответ основного запроса отображаем как ошибку всей модалки.
        state.isFetchError = true;
        return;
      }
    } else {
      // Подготавливаем локальное состояние для нового техпроцесса.
      state.initialOperations = [];
      state.description = '';

      // Создаём новый технологический процесс через API.
      const techProcess = await createTechProcess();

      if (!techProcess) {
        // Пустой ответ основного запроса отображаем как ошибку всей модалки.
        state.isFetchError = true;
        return;
      }

      // Разрешаем редактирование успешно созданного техпроцесса.
      state.isCanUpdatedTechProcess = true;
    }

    // Формируем отображаемый список из локально сохранённых операций.
    setOperationsList();
  } catch (error) {
    if (isAbortError(error)) {
      // Отменённый запрос не отображаем как ошибку интерфейса.
      return;
    }

    // Ошибку основного запроса отображаем на всё модальное окно.
    state.isFetchError = true;

    if (isClientError(error)) {
      // Показываем сообщение только для клиентской ошибки.
      showMessage('', error.message, 'e');
      return;
    }

    // Неизвестную ошибку передаём глобальному обработчику.
    throw error;
  } finally {
    // Завершаем loader после любого результата основного запроса.
    state.loader = false;
  }
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      // Выполняем основной запрос при открытии модального окна.
      await initializeModal();
    } else {
      // Очищаем локальные данные после закрытия модального окна.
      reset();
    }
  },
  {
    immediate: true
  }
);

watch(
  () => props.documents,
  () => {
    state.documents = props.documents;
  }
);

const { startThisTour } = useTour(
  'modal-tech-process-tour',
  modalTechProcessTour
);
</script>

<style scoped>
.modal-tech-process__operations-table {
  max-height: calc(100dvh - 220px);
}

table.table-yui-kit {
  width: 100%;
  border: 0;
  table-layout: fixed;
}
td.table-yui-kit__td:not(.center) {
  text-align: left;
}

td.table-yui-kit__td {
  height: 40px;
}

tr.table-yui-kit__tr {
  display: table-row !important;
}

th.table-yui-kit__th {
  font-size: 14px;
}

th.modal-tech-process__th_time {
  padding: 0px !important;
}

.modal-tech-process {
  min-height: 100vh;
  display: grid;
  overflow-x: hidden;
}

.modal-tech-process :deep(.modal-yui-kit__modal-content) {
  box-sizing: border-box;
}

.modal-tech-process__textarea {
  display: grid;
  align-content: start;
  gap: 10px;
  width: 480px;
  & .button-yui-kit {
    justify-self: start;
  }
}

.modal-tech-process__heading {
  font-size: 18px;
  margin: 0;
  font-weight: normal;
}

.modal-tech-process__title {
  --base-title-font-size: 20px;

  align-self: flex-start;

  & :deep(.base-title__title) {
    font-weight: bold;
    line-height: inherit;
  }
}

.modal-tech-process__documents {
  display: flex;
  justify-content: start;
  column-gap: 20px;
  margin-top: 20px;
}

.modal-tech-process__section-btns {
  display: flex;
  justify-content: space-between;
  gap: 20px;
}

.modal-tech-process__btns-section {
  flex: 1 1 0;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.modal-tech-process__btns-section:last-child {
  justify-content: flex-end;
}

:deep(textarea) {
  border: 0;
  border-radius: 0;
}

.modal-tech-process__documents-media {
  width: 480px;

  & .modal-tech-process__heading {
    width: fit-content;
  }
}

.modal-tech-process__table {
  display: grid;
  gap: 10px;
  justify-items: end;
}

.modal-tech-process__table-btns {
  display: inline-grid;
  grid-auto-flow: column;
  font-size: 14px;
  gap: 10px;
}

.attachment_links {
  padding: 0;

  & > p {
    margin: 0;
    cursor: pointer;
    color: var(--text-link);
    text-decoration: underline;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}

.align-start {
  align-content: start;
}

table.table-yui-kit .table-yui-kit__td_no-eclipse {
  text-overflow: initial;
}

.modal-tech-process__attention {
  color: var(--status-error);
  font-size: 14px;
}

.drag-handle {
  color: var(--border-table);
  cursor: default;
  padding: 0 !important;
  position: relative;
  vertical-align: middle;
}

.drag-handle__content {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drag-handle__content :deep(svg) {
  flex-shrink: 0;
}

.drag-handle_active {
  cursor: move;
  color: var(--text-light-color);
}
</style>
