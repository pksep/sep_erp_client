<template>
  <ModalRight
    class="modal-add-operation"
    width="1170px"
    :data-testid="`${dataTestid}-Modal`"
    :data-tour-id="props.open ? 'ModalAddOperation-Main' : undefined"
    :loader="state.loader"
    :open
    @close="closeModal"
  >
    <template #default>
      <div
        id="modal-operation-content"
        ref="content"
        class="modal-add-operation__content"
        :data-testid="`${dataTestid}-ModalContent`"
      >
        <div
          class="modal-add-operation__header"
          :data-testid="`${dataTestid}-Header`"
        >
          <BaseTitle
            class="modal-add-operation__title"
            data-tour-id="ModalAddOperation-Heading"
            :data-testid="`${dataTestid}-OperationTitle`"
            @unmount-support="startThisTour"
          >
            {{ props.operation?.id ? 'Изменение' : 'Добавление' }} операции
            технологического процесса
          </BaseTitle>

          <div
            class="modal-add-operation__options"
            :data-testid="`${dataTestid}-OperationHeader`"
          >
            <div
              data-print-field="operation"
              :data-testid="`${dataTestid}-Operation`"
            >
              <div :data-testid="`${dataTestid}-OperationSelector`">
                <div
                  class="modal-add-operation__filter-wrapper"
                  :data-testid="`${dataTestid}-Operation-Wrapper`"
                >
                  <span :data-testid="`${dataTestid}-OperationTypeLabel`">
                    Выбор типа операции:
                  </span>

                  <YBaseFilter
                    v-model="defaultOption"
                    class="modal-add-operation__select"
                    data-tour-id="ModalAddOperation-OperationType"
                    default-option="Не выбран"
                    title="Тип операции:"
                    is-search
                    :disabled="
                      !isCanUpdateTechProcess ||
                      (operation?.idx === 1 &&
                        props.entityType !== IzdType.detal)
                    "
                    :options="unwrapTitle(getTypeOperations)"
                    @change="handleSelect"
                  />
                </div>
              </div>
            </div>

            <RowLabel
              class="modal-add-operation__type-start-time"
              data-print-field="workStartCalcType"
              data-tour-id="ModalAddOperation-WorkStart"
              :data-testid="`${dataTestid}-Operation-TypeStartTime`"
            >
              <template #title>
                Расчет Начала работ для типа операции:
              </template>

              <template v-if="state.typeOperation" #default>
                <template v-if="!state.isLoadingTypeOperation">
                  {{
                    OperationWorkStartCalcLabels[
                      state.typeOperation.workStartCalcType
                    ]
                  }}
                </template>

                <YSkeleton v-else class="modal-add-operation__skeleton-label" />
              </template>
            </RowLabel>

            <div
              class="modal-add-operation__time-fields"
              :data-testid="`${dataTestid}-TimeFieldsSection`"
            >
              <div
                data-print-field="preTime"
                data-tour-id="ModalAddOperation-PreparationTime"
                :data-testid="`${dataTestid}-PreTime`"
              >
                <span :data-testid="`${dataTestid}-PreTimeLabel`"
                  >Подготовительное время, н.м.:</span
                >
                <span :data-testid="`${dataTestid}-PreTimeDisplay`">{{
                  state.preTime
                }}</span>
              </div>
              <div
                data-print-field="helperTime"
                data-tour-id="ModalAddOperation-AuxiliaryTime"
                :data-testid="`${dataTestid}-HelperTime`"
              >
                <span :data-testid="`${dataTestid}-HelperTimeLabel`"
                  >Вспомогательное время, н.м.:</span
                >
                <span :data-testid="`${dataTestid}-HelperTimeDisplay`">{{
                  state.helperTime
                }}</span>
              </div>
              <div
                data-print-field="mainTime"
                data-tour-id="ModalAddOperation-MainTime"
                :data-testid="`${dataTestid}-MainTime-Wrapper`"
              >
                <span :data-testid="`${dataTestid}-MainTimeLabel`"
                  >Основное время, н.м.:</span
                >
                <YInputNumber
                  v-model="state.mainTime"
                  class="initial modal-add-operation__main-time-input"
                  min="0"
                  :data-testid="`${dataTestid}-MainTimeInput`"
                />
              </div>
              <div
                data-print-field="totalTime"
                data-tour-id="ModalAddOperation-TotalTime"
                :data-testid="`${dataTestid}-TotalTime-Wrapper`"
              >
                <span :data-testid="`${dataTestid}-TotalTimeLabel`"
                  >Общее число время, м.:</span
                >
                <span :data-testid="`${dataTestid}-TotalTimeDisplay`">
                  {{
                    Number(state.preTime) +
                    Number(state.helperTime) +
                    Number(state.mainTime)
                  }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div
          class="modal-add-operation__recources"
          :data-testid="`${dataTestid}-recources`"
        >
          <div
            class="modal-add-operation__recource-block"
            data-print-field="equipment"
            :data-testid="`${dataTestid}-EquipmentSection`"
          >
            <div
              class="modal-add-operation__block-title"
              :data-testid="`${dataTestid}-EquipmentTitle`"
            >
              Выбор оборудования
            </div>

            <div
              class="modal-add-operation__recource-content"
              :data-testid="`${dataTestid}-EquipmentContent`"
            >
              <YTable
                class="modal-add-operation__recource-table"
                :data-testid="`${dataTestid}-EquipmentTable`"
              >
                <template #head>
                  <YHeadTableRow
                    class="modal-add-operation__head-row"
                    :data-testid="`${dataTestid}-HeadRow`"
                  >
                    <YTableTh
                      class="modal-add-operation__th"
                      data-excel-column="equipment"
                      data-tour-id="ModalAddOperation-Equipment"
                      :class="{
                        'selected-th': selectedExcelColumns.has('equipment')
                      }"
                    >
                      Выбранное оборудование
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.eqList.length !== 0">
                    <YTableRow
                      v-for="item of state.eqList"
                      :key="item.id"
                      class="modal-add-operation__row"
                      :data-testid="`${dataTestid}-EquipmentRow`"
                    >
                      <YTableTd
                        class="modal-add-operation__td"
                        :data-testid="`${dataTestid}-EquipmentName`"
                      >
                        {{ item.name }}
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <YTableRow
                    v-else
                    class="modal-add-operation__row"
                    :data-testid="`${dataTestid}-EmptyRow`"
                  >
                    <YTableTd
                      class="modal-add-operation__td"
                      :data-testid="`${dataTestid}-EmptyTd`"
                    >
                      -
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <YButton
                class="modal-add-operation__recource-button"
                data-tour-id="ModalAddOperation-AddEquipment"
                size="small"
                :data-testid="`${dataTestid}-AddEquipmentBtn`"
                @click="addAttachment('eq')"
              >
                <template #left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>

                <template #default> Добавить </template>
              </YButton>
            </div>
          </div>

          <div
            class="modal-add-operation__recource-block"
            data-print-field="instrument"
            :data-testid="`${dataTestid}-ToolsSection`"
          >
            <div
              class="modal-add-operation__block-title"
              :data-testid="`${dataTestid}-ToolsTitle`"
            >
              Выбор инструмента
            </div>

            <div
              class="modal-add-operation__recource-content"
              :data-testid="`${dataTestid}-ToolsContent`"
            >
              <YTable
                class="modal-add-operation__recource-table"
                :data-testid="`${dataTestid}-ToolsTable`"
              >
                <template #head>
                  <YHeadTableRow
                    class="modal-add-operation__head-row"
                    :data-testid="`${dataTestid}-HeadRow`"
                  >
                    <YTableTh
                      class="modal-add-operation__th"
                      data-excel-column="instrument"
                      data-tour-id="ModalAddOperation-Tools"
                      :class="{
                        'selected-th': selectedExcelColumns.has('instrument')
                      }"
                      :data-testid="`${dataTestid}-ThToolsName`"
                    >
                      Выбранные инструменты
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.instrumentList.length !== 0">
                    <YTableRow
                      v-for="item of state.instrumentList"
                      :key="item.id"
                      class="modal-add-operation__row"
                      :data-testid="`${dataTestid}-ToolsRow`"
                    >
                      <YTableTd
                        class="modal-add-operation__td"
                        :data-testid="`${dataTestid}-ToolsName`"
                      >
                        {{ item.name }}
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <YTableRow
                    v-else
                    class="modal-add-operation__row"
                    :data-testid="`${dataTestid}-EmptyRow`"
                  >
                    <YTableTd
                      class="modal-add-operation__td"
                      :data-testid="`${dataTestid}-EmptyTd`"
                    >
                      -
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <YButton
                class="modal-add-operation__recource-button"
                data-tour-id="ModalAddOperation-AddTools"
                size="small"
                :data-testid="`${dataTestid}-AddToolsBtn`"
                @click="addAttachment('instrument')"
              >
                <template #left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>

                <template #default> Добавить </template>
              </YButton>
            </div>
          </div>

          <div
            class="modal-add-operation__recource-block"
            data-print-field="tooling"
            :data-testid="`${dataTestid}-EquipmentSection`"
          >
            <div
              class="modal-add-operation__block-title"
              :data-testid="`${dataTestid}-EquipmentTitle`"
            >
              Выбор оснастки
            </div>

            <div
              class="modal-add-operation__recource-content"
              :data-testid="`${dataTestid}-EquipmentContent`"
            >
              <YTable
                class="modal-add-operation__recource-table"
                :data-testid="`${dataTestid}-EquipmentTable`"
              >
                <template #head>
                  <YHeadTableRow
                    class="modal-add-operation__head-row"
                    :data-testid="`${dataTestid}-HeadRow`"
                  >
                    <YTableTh
                      class="modal-add-operation__th"
                      data-excel-column="tooling"
                      data-tour-id="ModalAddOperation-Tooling"
                      :class="{
                        'selected-th': selectedExcelColumns.has('tooling')
                      }"
                      :data-testid="`${dataTestid}-ThEquipmentName`"
                    >
                      Выбранная оснастка
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.instrumentOsnList.length !== 0">
                    <YTableRow
                      v-for="item of state.instrumentOsnList"
                      :key="item.id"
                      class="modal-add-operation__row"
                      :data-testid="`${dataTestid}-EquipmentRow`"
                    >
                      <YTableTd
                        class="modal-add-operation__td"
                        :data-testid="`${dataTestid}-EquipmentName`"
                      >
                        {{ item.name }}
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <YTableRow
                    v-else
                    class="modal-add-operation__row"
                    :data-testid="`${dataTestid}-EmptyRow`"
                  >
                    <YTableTd
                      class="modal-add-operation__td"
                      :data-testid="`${dataTestid}-EmptyTd`"
                    >
                      -
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <YButton
                class="modal-add-operation__recource-button"
                data-tour-id="ModalAddOperation-AddTooling"
                size="small"
                :data-testid="`${dataTestid}-AddToolingBtn`"
                @click="addAttachment('instrumentOsn')"
              >
                <template #left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>

                <template #default> Добавить </template>
              </YButton>
            </div>
          </div>

          <div
            class="modal-add-operation__recource-block"
            data-print-field="measuringInstrument"
            :data-testid="`${dataTestid}-ResourcesSection`"
          >
            <div
              class="modal-add-operation__block-title"
              :data-testid="`${dataTestid}-ResourcesTitle`"
            >
              Выбранные мерительные инструменты
            </div>

            <div
              class="modal-add-operation__recource-content"
              :data-testid="`${dataTestid}-ResourcesContent`"
            >
              <YTable
                class="modal-add-operation__recource-table"
                :data-testid="`${dataTestid}-ResourcesTable`"
              >
                <template #head>
                  <YHeadTableRow
                    class="modal-add-operation__head-row"
                    :data-testid="`${dataTestid}-HeadRow`"
                  >
                    <YTableTh
                      class="modal-add-operation__th"
                      data-excel-column="measuringInstrument"
                      data-tour-id="ModalAddOperation-MeasuringTools"
                      :class="{
                        'selected-th': selectedExcelColumns.has(
                          'measuringInstrument'
                        )
                      }"
                      :data-testid="`${dataTestid}-ThInstrumentMerName`"
                    >
                      Выбранный мерительный инструмент
                    </YTableTh>
                  </YHeadTableRow>
                </template>

                <template #body>
                  <template v-if="state.instrumentMerList.length !== 0">
                    <YTableRow
                      v-for="item of state.instrumentMerList"
                      :key="item.id"
                      class="modal-add-operation__row"
                      :data-testid="`${dataTestid}-InstrumentMerRow`"
                    >
                      <YTableTd
                        class="modal-add-operation__td"
                        :data-testid="`${dataTestid}-InstrumentMerName`"
                      >
                        {{ item.name }}
                      </YTableTd>
                    </YTableRow>
                  </template>

                  <YTableRow
                    v-else
                    class="modal-add-operation__row"
                    :data-testid="`${dataTestid}-EmptyRow`"
                  >
                    <YTableTd
                      class="modal-add-operation__td"
                      :data-testid="`${dataTestid}-EmptyTd`"
                    >
                      -
                    </YTableTd>
                  </YTableRow>
                </template>
              </YTable>

              <YButton
                class="modal-add-operation__recource-button"
                data-tour-id="ModalAddOperation-AddMeasuringTools"
                size="small"
                :data-testid="`${dataTestid}-AddResourcesBtn`"
                @click="addAttachment('instrumentMer')"
              >
                <template #left-icon>
                  <YIcon height="16" name="plus" width="16" />
                </template>

                <template #default> Добавить </template>
              </YButton>
            </div>
          </div>
        </div>

        <div
          class="modal-add-operation__decription-block"
          data-print-field="description"
          :data-testid="`${dataTestid}-DescriptionSection`"
        >
          <div
            class="modal-add-operation__block-title"
            :data-testid="`${dataTestid}-DescriptionLabel`"
          >
            Описание/Примечание
          </div>

          <YTextarea
            v-model="state.description"
            class="secondary modal-add-operation__textarea"
            data-tour-id="ModalAddOperation-Description"
            maxlength="250"
            placeholder="Введите примечание"
            :data-testid="`${dataTestid}-DescriptionInput`"
          />
        </div>
      </div>

      <SelectAttachmentModal
        :data-testid="`${dataTestid}-SelectAttachmentModal`"
        :filter-instance-type-index="instrumentTypeIndex"
        :list="tableData"
        :open="Boolean(state.attachmentType)"
        :type-recource="
          state.attachmentType === 'eq'
            ? RecourcesEntityEnum.equipment
            : RecourcesEntityEnum.instrument
        "
        @response="setAttachment"
        @unmount="state.attachmentType = null"
      />
    </template>

    <template #bottom>
      <div class="base-modal__footer">
        <div class="base-modal__section-button"></div>

        <div
          class="base-modal__section-button base-modal__section-button_return"
        >
          <YButton
            data-tour-id="ModalAddOperation-Cancel"
            type="outline"
            :data-testid="`${dataTestid}-CancelButton`"
            @click="closeModal"
          >
            Отменить
          </YButton>

          <YButton
            data-tour-id="ModalAddOperation-Save"
            type="outline"
            :data-testid="`${dataTestid}-SaveButton`"
            :disabled="isDisabledSave"
            @click="saveOperation"
          >
            Сохранить
          </YButton>
        </div>

        <div class="base-modal__section-button">
          <HtmlTablePrintControl
            button-size="medium"
            class="base-modal__button base-modal__button_print"
            data-tour-id="ModalAddOperation-Print"
            print-target="#modal-operation-content"
            selection-key="components/BaseDetal/ModalAddOperation:print"
            type="outline"
            right-modal
            :column-definitions="OperationCardExcelColumnDefinitions"
            :data-testid="`${dataTestid}-PrintButton`"
            :disabled="Boolean(excelDisabledReason)"
            :print-action="handlePrint"
          />

          <TableExcelExportControl
            v-if="props.open"
            button-size="medium"
            button-type="outline"
            data-tour-id="ModalAddOperation-ExcelExport"
            selection-key="components/BaseDetal/ModalAddOperation:excel"
            right-modal
            :column-definitions="OperationCardExcelColumnDefinitions"
            :create-request="createExcelRequest"
            :data-testid="`${dataTestid}-ExcelExport`"
            :disabled="Boolean(excelDisabledReason)"
            :disabled-reason="excelDisabledReason"
            @selection-change="selectedExcelColumns = $event"
          />
        </div>
      </div>
    </template>
  </ModalRight>
</template>
<script setup lang="ts">
import HtmlTablePrintControl from '@/components/ExcelExport/HtmlTablePrintControl.vue';
import BaseTitle from '@/UI/Labels/BaseTitle.vue';
import { useTour } from '@/extensions/use-tour';
import { modalAddOperationTour } from './modal-add-operation.tour';
/**
 * [TemplateDiscovery]:
 * /detal/add База деталей - Добавить деталь
 * [DiscoveryConditions]:
 * Кликнул на заголовок Технологический процесс -> Добавить операцию
 */

import {
  computed,
  onUnmounted,
  reactive,
  ref,
  useTemplateRef,
  watch
} from 'vue';
import { usePermissionsStore } from '@/stores/permissions';
import { useOperationStore } from '@/stores/operation';
import {
  IModalAddOperationEmit,
  IModalAddOperationProps
} from '@/components/BaseDetal/interfaces/interfaces';
import SelectAttachmentModal from '@/components/Company/SelectAttachmentModal.vue';
import {
  IzdType,
  ModelOperation,
  CreateOperationCardExcelExportSchema,
  ExcelExportReportType,
  OperationCardExcelColumnDefinitions,
  OperationWorkStartCalcLabels
} from '@pksep/zod-shared';
import { OptionsObject } from '@/utils/types/types';
import { printTableSafely } from '@/utils/print/print-html-safely';
import TableExcelExportControl from '@/components/ExcelExport/TableExcelExportControl.vue';
import { showMessage } from '@/utils';
import { RecourcesEntityEnum } from '@/utils/enums';
import ModalRight from '@/UI/ModalRight.vue';
import { storeToRefs } from 'pinia';
import useOperation from '@/api/operation';
import { isClientError } from '@pksep/reqi';
import RowLabel from '@/UI/Labels/RowLabel.vue';
import { PRODUCTS_UPDATE_PERMISSION } from '@/utils/permissions/permission-policies';

const permissionsStore = usePermissionsStore();
const operationStore = useOperationStore();
const {
  fetchOneOperationById,
  createOperation,
  updateOperation,
  fetchGetTypeOperationById
} = useOperation();
const props = withDefaults(defineProps<IModalAddOperationProps>(), {
  techProcessId: null,
  isCanUpdateTechProcess: false
});
const emits = defineEmits<IModalAddOperationEmit>();
const { startThisTour } = useTour(
  'modal-add-operation-tour',
  modalAddOperationTour
);
const defaultOption = ref(null);

const savedExcelSnapshot = ref<string | null>(null);
const selectedExcelColumns = ref(new Set<string>());

type typeOfAttachment =
  | 'instrument'
  | 'instrumentMer'
  | 'instrumentOsn'
  | 'eq'
  | null;

const state = reactive({
  attachmentType: null as typeOfAttachment,
  formData: null,
  loader: false,
  instrumentList: [],
  instrumentMerList: [],
  instrumentOsnList: [],
  eqList: [],
  preTime: 0,
  helperTime: 0,
  mainTime: 0,
  generalCountTime: 0,
  name: null,
  description: '',
  id: null,
  isLoadingTypeOperation: false,
  typeOperation: null
});

const { getTypeOperations } = storeToRefs(operationStore);

const hasAccess = computed(() =>
  permissionsStore.canRequirement(PRODUCTS_UPDATE_PERMISSION)
);

const isDisabledSave = computed(() => {
  if (!hasAccess.value) return true;

  return false;
});

const tableData = computed(() => {
  switch (state.attachmentType) {
    case 'instrument':
      return state.instrumentList;
    case 'instrumentMer':
      return state.instrumentMerList;
    case 'instrumentOsn':
      return state.instrumentOsnList;
    case 'eq':
      return state.eqList;

    default:
      return [];
  }
});

/** Сравнивает только поля формы, которые попадут в сохранённую карточку Excel. */
const getExcelSnapshot = (): string =>
  JSON.stringify({
    name: state.name,
    preTime: Number(state.preTime),
    helperTime: Number(state.helperTime),
    mainTime: Number(state.mainTime),
    description: state.description || '',
    equipment: state.eqList,
    instrument: state.instrumentList,
    tooling: state.instrumentOsnList,
    measuringInstrument: state.instrumentMerList
  });

const excelDisabledReason = computed(() => {
  if (state.loader || state.isLoadingTypeOperation || !savedExcelSnapshot.value)
    return 'Сначала загрузите сохранённую операцию';
  if (!state.id || state.id !== props.operation?.id)
    return 'Сначала сохраните операцию';
  if (savedExcelSnapshot.value !== getExcelSnapshot())
    return 'Сохраните изменения операции перед экспортом';
  return '';
});

const contentRef = useTemplateRef<HTMLElement | null>('content');

/** Запрос содержит только сохранённый ID и выбранные серверные поля. */
const createExcelRequest = (columns: string[]) =>
  CreateOperationCardExcelExportSchema.parse({
    reportType: ExcelExportReportType.operationCard,
    columns,
    filters: { operationId: state.id }
  });

/** Печатает карточку операции в прежнем формате. */
const handlePrint = async (
  columnSelection: ReadonlySet<string>
): Promise<void> => {
  if (!contentRef.value) return;

  await printTableSafely({
    columnSelection,
    printable: contentRef.value,
    type: 'html',
    targetStyles: ['*'],
    font_size: '14pt',
    style: '',
    documentTitle: 'Типы операций'
  });
};

const unwrapTitle = (objectItems: ModelOperation[]): OptionsObject[] =>
  objectItems.map(item => ({ key: item.name + '', value: item.name + '' }));

const handleSelect = (selectedName: string): void => {
  const typeOperation = getTypeOperations.value.find(
    t => t.name === selectedName
  );

  state.name = typeOperation.id;
  state.preTime = typeOperation.preTimeMinute;
  state.helperTime = typeOperation.helperTimeMinute;

  loadTypeOperation(typeOperation.id);
};

const instrumentTypeIndex = computed(() => {
  switch (state.attachmentType) {
    case 'instrumentMer':
      return 3;
    case 'instrumentOsn':
      return 2;
  }

  return 0;
});

const setAttachment = (res: any) => {
  const data = res.map(item => ({ id: item.id, name: item.name }));

  switch (state.attachmentType) {
    case 'instrument':
      state.instrumentList = data;
      break;
    case 'instrumentMer':
      state.instrumentMerList = data;
      break;
    case 'instrumentOsn':
      state.instrumentOsnList = data;
      break;
    case 'eq':
      state.eqList = data;
  }
  state.attachmentType = null;
};

const saveOperation = async (): Promise<void> => {
  try {
    if (!state.formData) state.formData = new FormData();

    if (state.name === null) {
      showMessage('', 'Выберите тип операции', 'w');
      return;
    }

    if (!props.techProcessId) {
      showMessage('', 'Выберите Технологический процесс', 'w');
      return;
    }

    state.formData.append('name', state.name);
    state.formData.append('preTime', state.preTime);
    state.formData.append('helperTime', state.helperTime);
    state.formData.append('mainTime', state.mainTime);
    state.formData.append('techProcessId', props.techProcessId);
    state.formData.append(
      'generalCountTime',
      Number(state.preTime) + Number(state.helperTime) + Number(state.mainTime)
    );
    state.formData.append('description', state.description);
    state.formData.append(
      'instrumentList',
      state.instrumentList.length ? JSON.stringify(state.instrumentList) : null
    );
    state.formData.append(
      'instrumentMerList',
      state.instrumentMerList.length
        ? JSON.stringify(state.instrumentMerList)
        : null
    );
    state.formData.append(
      'instrumentOsnList',
      state.instrumentOsnList.length
        ? JSON.stringify(state.instrumentOsnList)
        : null
    );
    state.formData.append(
      'eqList',
      state.eqList.length ? JSON.stringify(state.eqList) : null
    );
    let res;
    if (props.operation?.id && state.id) {
      state.formData.append('id', state.id);
      res = await updateOperation(state.formData);
    } else {
      res = await createOperation(state.formData);
    }
    state.formData = new FormData();

    if (res) {
      emits('unmount-save', res);
    }
    closeModal();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
    throw error;
  } finally {
    closeModal();
  }
};

const loadTypeOperation = async (id: number): Promise<void> => {
  try {
    state.isLoadingTypeOperation = true;
    state.typeOperation = await fetchGetTypeOperationById({
      id: id,
      attributes: ['id', 'name', 'workStartCalcType']
    });
  } catch (error) {
    state.typeOperation = null;
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  } finally {
    state.isLoadingTypeOperation = false;
  }
};

const addAttachment = (type: typeOfAttachment) => {
  state.attachmentType = type;
};

const closeModal = () => {
  emits('unmount-close');
};

const init = async (): Promise<void> => {
  savedExcelSnapshot.value = null;
  try {
    state.loader = true;
    state.isLoadingTypeOperation = true;
    const promises = [];
    /** Загружает типы операций с нормативами времени для формы. */
    const promiseFuncGetType = async (): Promise<void> => {
      // Обновляем общий кэш: сокращённый список рабочих операций не содержит нормативов времени.
      await operationStore.getAllTypeOperations(true);
    };

    const promiseFunctGetOperation = async (): Promise<void> => {
      if (props.operation?.id) {
        const op = await fetchOneOperationById(props.operation.id, 'card');

        state.id = op.id;
        state.name = op.name;
        state.preTime = op.preTime;
        state.helperTime = op.helperTime;
        state.mainTime = op.mainTime;
        state.generalCountTime =
          Number(state.preTime) +
          Number(state.helperTime) +
          Number(state.mainTime);
        state.description = op.description;

        if (op.instrumentList)
          state.instrumentList = JSON.parse(op.instrumentList);
        if (op.instrumentMerList)
          state.instrumentMerList = JSON.parse(op.instrumentMerList);

        if (op.instrumentOsnList)
          state.instrumentOsnList = JSON.parse(op.instrumentOsnList);
        if (op.eqList) state.eqList = JSON.parse(op.eqList);
        defaultOption.value = op.typeOperation.name;

        state.typeOperation = op.typeOperation;
      }
    };

    promises.push(promiseFuncGetType(), promiseFunctGetOperation());

    await Promise.all(promises);
    if (state.id === props.operation?.id && state.id)
      savedExcelSnapshot.value = getExcelSnapshot();
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    console.error(error);

    throw error;
  } finally {
    state.isLoadingTypeOperation = false;
    state.loader = false;
  }
};

const reset = (): void => {
  savedExcelSnapshot.value = null;
  defaultOption.value = null;
  state.description = '';
  state.instrumentList = [];
  state.instrumentMerList = [];
  state.instrumentOsnList = [];
  state.eqList = [];
  state.name = null;
  state.formData = null;

  state.id = null;
  state.attachmentType = null;
  state.preTime = 0;
  state.helperTime = 0;
  state.mainTime = 0;
};

watch(
  () => props.open,
  async () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  },
  {
    immediate: true
  }
);

onUnmounted(() => {
  closeModal();
  reset();
});
</script>

<style scoped>
.modal-add-operation__content,
.modal-add-operation__recource-block,
.modal-add-operation__recource-content,
.modal-add-operation__filter-wrapper,
.modal-add-operation__decription-block {
  display: flex;
  flex-direction: column;
}

.modal-add-operation__content {
  gap: 20px;
}

/* Та же итоговая высота, что у соседних кнопок с рамкой. */
.modal-add-operation :deep(.table-excel-export-control__button) {
  height: 52px;
}

.modal-add-operation__title {
  --base-title-font-size: 20px;

  & :deep(.base-title__title) {
    font-weight: 700;
  }
}

@media print {
  .modal-add-operation__title :deep(.base-title__icon) {
    display: none;
  }
}

.modal-add-operation__options {
  margin-top: 15px;
  border-radius: 10px;
  padding: 30px;
  display: grid;
  gap: 15px;
  background-color: var(--table-surface-accent);

  & > div {
    display: flex;
    gap: 22px;
    justify-content: space-between;

    & > div {
      width: 25%;
      display: grid;
      gap: 10px;

      & .initial {
        width: 100%;
      }
    }
  }
}

/* Четыре колонки делят доступную ширину вместе с промежутками между ними. */
.modal-add-operation__options > .modal-add-operation__time-fields {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 22px;
}

.modal-add-operation__options > .modal-add-operation__time-fields > div {
  width: auto;
  min-width: 0;
}

/* Поле и кнопки остаются внутри фиксированной высоты библиотечного fieldset. */
.modal-add-operation__main-time-input {
  box-sizing: border-box;
  min-width: 0;
}

.modal-add-operation__main-time-input :deep(.input-yui-kit__input) {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% - 42px);
  min-width: 0;
  height: 100%;
  padding-right: 8px;
}

.modal-add-operation__main-time-input :deep(.input-yui-kit__buttons) {
  position: absolute;
  top: 50%;
  right: 8px;
  margin-right: 0;
  transform: translateY(-50%);
}

.modal-add-operation__filter-wrapper {
  gap: 10px;
}

.content_block {
  margin-bottom: 20px;
  & > div {
    display: flex;
    gap: 20px;

    & > div {
      margin-top: 20px;
      flex: 1;
    }
  }
}

table.table-yui-kit {
  overflow: hidden;
  width: 100%;

  & td.table-yui-kit__td {
    text-align: left;
  }

  & th.table-yui-kit__th,
  & td.table-yui-kit__td {
    padding: 11px 8px;
    font-size: 14px;
    border-right: 0;
  }
}

.btn-control > button {
  margin: 0;
  margin-top: 10px;
}

:deep(.btn-control_add > .button-yui-kit span) {
  display: inline-flex;
}

.modal-add-operation__select {
  & :deep(.filter__header) {
    max-height: 44px;
    max-width: max-content;
  }

  & :deep(.filter__options) {
    width: initial;
  }
}

:deep(.modal-yui-kit__modal-content) {
  display: flex;
  justify-content: space-between;
  flex-direction: column;

  gap: 30px;
}

.modal-add-operation__recources {
  display: grid;
  gap: 20px;
  grid-template-columns: 1fr 1fr;
}

.base-modal__footer {
  bottom: 0;

  display: flex;
  justify-content: space-between;
  align-items: center;

  width: 100%;
  z-index: 10;
}

.base-modal__section-button {
  flex: 1 1 0;
}

.base-modal__section-button_return {
  display: grid;
  place-content: center;
  position: relative;
  grid-auto-flow: column;
  gap: 20px;
  width: 100%;
}

.modal-add-operation__decription-block {
  gap: 10px;
  width: calc(50% - 10px);
}

.base-modal__section-button :deep(.button-yui-kit span) {
  display: flex;
}

.base-modal__section-button {
  flex: 1 1 0;
}
.base-modal__section-button:last-child {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modal-add-operation__recource-block {
  gap: 15px;
}

.modal-add-operation__recource-content {
  gap: 10px;
}

.modal-add-operation__block-title {
  font-size: 18px;
}

.modal-add-operation__recource-button {
  align-self: flex-end;
}

th.modal-add-operation__th {
  height: 40px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-add-operation .modal-add-operation__type-start-time {
  justify-self: flex-start;
  gap: 10px;
}

.modal-add-operation__skeleton-label {
  width: 15ch;
  height: 1lh;
}

.modal-add-operation__td {
  height: 40px;
}
</style>
