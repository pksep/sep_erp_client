<template>
  <ModalRight
    data-tour-id="ModalMark-Main"
    width="758px"
    :data-testid="`${props.dataTestid}-ModalRight`"
    :open="state.openModal"
    @unmount-close="closeModal"
    @unmount-support="startThisTour"
  >
    <template #title>Отметка о выполнении</template>

    <div class="modal-content" data-testid="ModalMark-ModalContent">
      <div class="head-block" data-testid="ModalMark-HeadBlock">
        <div
          data-testid="ModalMark-HeadBlock-Type"
          data-tour-id="ModalMark-Type"
        >
          <span class="title" data-testid="ModalMark-TypeLabel">Тип:</span>
          <span data-testid="ModalMark-TypeValue">
            {{
              state.typeIzdFromProps === ProductionOperationType.assembly
                ? 'Сборная единица'
                : 'Деталь'
            }}</span
          >
        </div>
        <div
          data-testid="ModalMark-HeadBlock-ObjName"
          data-tour-id="ModalMark-EntityName"
        >
          <span class="title" data-testid="ModalMark-ObjNameLabel"
            >Наименование:</span
          >
          <span
            class="link"
            data-testid="ModalMark-ObjNameValue"
            @click="openChangeEntityPage"
            >{{ state.objName }}</span
          >
        </div>
        <div
          data-testid="ModalMark-HeadBlock-Designation"
          data-tour-id="ModalMark-Designation"
        >
          <span class="title" data-testid="ModalMark-DesignationLabel"
            >Обозначение:</span
          >
          <span
            class="link"
            data-testid="ModalMark-DesignationValue"
            @click="openChangeEntityPage"
            >{{ state.objDesignation }}</span
          >
        </div>
        <div
          data-testid="ModalMark-HeadBlock-Date"
          data-tour-id="ModalMark-MarkDate"
        >
          <span class="title" data-testid="ModalMark-DateLabel">
            Дата отметки:</span
          >
          <span data-testid="ModalMark-DateValue">
            {{ dateCreatedMark }}
          </span>
        </div>
        <div
          class="operations"
          data-testid="ModalMark-HeadBlock-Operations"
          data-tour-id="ModalMark-Operation"
        >
          <span class="title" data-testid="ModalMark-OperationLabel"
            >Операция:</span
          >
          <div class="steps" data-testid="ModalMark-OperationSteps">
            <span
              v-if="!!state.izd?.before"
              data-testid="ModalMark-OperationBefore"
            >
              {{
                `${state.izd?.before?.name}. ${state.izd?.before?.full_name} >`
              }}
            </span>
            <span
              v-if="!!state.izd?.current"
              class="current"
              data-testid="ModalMark-OperationCurrent"
            >
              {{
                `${state.izd?.current?.name}. ${state.izd?.current?.full_name} ${!!state.izd?.after ? '>' : ''}`
              }}
            </span>
            <span
              v-if="!!state.izd?.after"
              data-testid="ModalMark-OperationAfter"
            >
              {{ `${state.izd?.after?.name}. ${state.izd?.after?.full_name}` }}
            </span>
          </div>
        </div>
        <div
          v-if="!props.isHideComplet"
          data-testid="ModalMark-HeadBlock-Completed"
          data-tour-id="ModalMark-Completed"
        >
          <span class="title" data-testid="ModalMark-CompletedLabel"
            >Выполнено:
          </span>
          <span data-testid="ModalMark-CompletedCount">
            {{ state.objKolvoCreateInOperation }} из
            {{
              props.maxByComplect !== null
                ? props.maxByComplect
                : state.objKolvoAll
            }}</span
          >
        </div>
        <div
          data-testid="ModalMark-ExecutiveParagraph"
          data-tour-id="ModalMark-Shipped"
        >
          <span class="title" data-testid="ModalMark-ExecutiveLabel"
            >Кол-во отгруженных
            {{
              state.typeIzdFromProps === ProductionOperationType.metalworking
                ? 'деталей'
                : 'сборочных единиц'
            }}:</span
          >
          <span data-testid="ModalMark-ExecutiveValue">{{
            state.quantityShipped
          }}</span>
        </div>
      </div>

      <div data-testid="ModalMark-Fields">
        <div class="field" data-testid="ModalMark-Fields-Flex">
          <span data-testid="ModalMark-FieldsDateLabel">Дата исполнения:</span>
          <YCalendar
            v-model="state.date"
            class="modal-mark__calendar"
            data-testid="ModalMark-DatePicterCustom"
            data-tour-id="ModalMark-ExecutionDate"
            is-small
            @change="changeDatePicter"
          />
        </div>
        <div class="field" data-testid="ModalMark-ExecutiveField">
          <span data-testid="ModalMark-ExecutiveFieldLabel">Исполнитель:</span>
          <YBaseFilter
            v-model="defaultOptionResponsible"
            class="modal-mark__executor"
            data-testid="ModalMark-ExecutiveSelect"
            data-tour-id="ModalMark-Filter-Ispolniteli-1"
            default-option="Не выбран"
            title="Исполнители:"
            is-search
            :options="state.userOptaions"
            @change="filterUsers"
          />
        </div>
        <div class="block" data-testid="ModalMark-FieldsBlock">
          <div
            class="field"
            data-testid="ModalMark-ExecutiveCountParagraph"
            style="margin-top: 0"
          >
            <span data-testid="ModalMark-ExecutiveCountText"
              >Кол-во выполненных
              {{
                state.typeIzdFromProps === ProductionOperationType.metalworking
                  ? 'деталей'
                  : 'сборочных единиц'
              }}:</span
            >
            <YInputNumber
              v-model="state.actualKol"
              class="minor"
              data-testid="ModalMark-ExecutiveCountInput"
              data-tour-id="ModalMark-CompletedQuantity"
              style="width: 97px"
              is-integer
              :max="state.objMaxDet"
              :min="state.minDet"
              @update:model-value="handleChangeActualKol"
            />
          </div>

          <div class="field" data-testid="ModalMark-FlawParagraph">
            <label class="modal-mark__label" data-testid="ModalMark-FlawLabel">
              <span data-testid="ModalMark-FlawTitle">Брак:</span>
              <span data-testid="ModalMark-FlawTitleInput">
                <YCheckbox
                  v-model="state.brak"
                  data-testid="ModalMark-FlawInput"
                  data-tour-id="ModalMark-Defect"
                  style="vertical-align: middle; margin-left: 10px"
                  @update:model-value="updateObjMaxKolvo"
                />
              </span>
            </label>
            <h5 data-testid="ModalMark-Attention" style="margin-left: -5px">
              <span data-testid="ModalMark-AttentionSymbol">*</span
              >{{
                +state.actualKol
                  ? 'Относится ко всем деталям'
                  : 'Кол-во деталей не выбрано'
              }}
            </h5>
          </div>
        </div>
      </div>
      <Accordion
        class="accordion"
        data-testid="ModalMark"
        data-tour-id="ModalMark-TimeDistribution"
        style="margin-top: 20px"
        title="Распределение времени"
        open
        :type="AccordionTypeEnum.minor"
      >
        <div data-testid="ModalMark-FactParagraph">
          <div
            class="fields-2"
            data-testid="ModalMark-Time1Operation"
            data-tour-id="ModalMark-EstimatedTimeTable"
          >
            <span data-testid="ModalMark-Time1Operation-Title"
              >Расчетное время (чч:мм)</span
            >
            <YTable
              data-testid="ModalMark-Time1Operation-Table"
              style="width: 668px"
            >
              <template #colspan>
                <col style="width: 100px" />
                <col style="width: 150px" />
                <col style="width: 150px" />
                <col style="width: 120px" />
                <col />
              </template>
              <template #head>
                <YHeadTableRow data-testid="ModalMark-Time1Operation-TableRow">
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-Popover"
                    style="height: 40px"
                  />
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-preTime"
                    data-tour-id="ModalMark-Column-Podgotovitelnoe-2"
                  >
                    Подготовительное
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-helperTime"
                    data-tour-id="ModalMark-Column-Vspomogatelnoe-3"
                  >
                    Вспомогательное
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-mainTime"
                    data-tour-id="ModalMark-Column-Osnovnoe-4"
                  >
                    Основное
                  </YTableTh>
                  <YTableTh
                    data-testid="ModalMark-Time1TableHeader-allTime"
                    data-tour-id="ModalMark-Column-ObscheeVremya-5"
                  >
                    Общее время
                  </YTableTh>
                </YHeadTableRow>
              </template>
              <template #body>
                <YTableRow data-testid="ModalMark-Time1TableBody-TableRow">
                  <YTableTh
                    data-testid="ModalMark-TableTh-Na1Sht"
                    data-tour-id="ModalMark-Column-Na1Sht-6"
                    >На 1 шт</YTableTh
                  >
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-preTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      getDurationFromMinutes(
                        state.operationExecutionTime.preTime
                      )
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      getDurationFromMinutes(
                        state.operationExecutionTime.helperTime
                      )
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{ getDurationFromMinutes(state.oldMainTime) }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time1TableData-mainTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      getDurationFromMinutes(
                        state.operationExecutionTime.preTime +
                          state.operationExecutionTime.helperTime +
                          state.oldMainTime
                      )
                    }}
                  </YTableTd>
                </YTableRow>
                <YTableRow data-testid="ModalMark-Time2TableBody-TableRow">
                  <YTableTh
                    data-testid="ModalMark-TableTh-NaPartiyu"
                    data-tour-id="ModalMark-Column-NaPartiyu-7"
                    >На партию</YTableTh
                  >
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-preTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      getDurationFromMinutes(
                        state.operationExecutionTime.preTime
                      )
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-helperTime"
                    style="padding: 4px 10px"
                  >
                    {{
                      getDurationFromMinutes(
                        state.operationExecutionTime.helperTime *
                          state.actualKol
                      )
                    }}
                  </YTableTd>
                  <YTableTd
                    data-testid="ModalMark-Time3TableData-mainTime"
                    style="padding: 4px 10px"
                    >{{
                      getDurationFromMinutes(
                        state.oldMainTime * state.actualKol
                      )
                    }}</YTableTd
                  >
                  <YTableTd
                    data-testid="ModalMark-Time2TableData-mainTime"
                    style="padding: 4px 10px"
                    >{{
                      getDurationFromMinutes(
                        state.operationExecutionTime.preTime +
                          state.operationExecutionTime.helperTime *
                            state.actualKol +
                          state.oldMainTime * state.actualKol
                      )
                    }}
                  </YTableTd>
                </YTableRow>
              </template>
            </YTable>
          </div>
          <div
            class="field"
            data-testid="ModalMark-FactSection"
            style="margin-top: 15px"
          >
            <span data-testid="ModalMark-FactTitle"
              >Фактическое время выполнения (мин)</span
            >

            <YInputNumber
              v-model="state.executionTime"
              class="minor"
              data-testid="ModalMark-FactInput"
              data-tour-id="ModalMark-ExecutionTime"
              style="width: 97px"
              :min="
                state.operationExecutionTime.preTime +
                state.operationExecutionTime.helperTime * state.actualKol
              "
              @update:model-value="handleChangeExecutionTime"
            />
          </div>
        </div>

        <div
          class="fields-2"
          data-testid="ModalMark-Time3Operation"
          data-tour-id="ModalMark-ActualTimeTable"
          style="margin-top: 15px"
        >
          <span>Фактическое время (чч:мм)</span>
          <YTable
            data-testid="ModalMark-Time3Operation-Table"
            style="width: 668px"
          >
            <template #colspan>
              <col style="width: 100px" />
              <col style="width: 150px" />
              <col style="width: 150px" />
              <col style="width: 120px" />
              <col />
            </template>
            <template #head>
              <YHeadTableRow data-testid="ModalMark-Time3Operation-TableRow">
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-popover"
                  style="height: 40px"
                />
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-preTime"
                  data-tour-id="ModalMark-Column-Podgotovitelnoe-9"
                >
                  Подготовительное
                </YTableTh>
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-helperTime"
                  data-tour-id="ModalMark-Column-Vspomogatelnoe-10"
                >
                  Вспомогательное
                </YTableTh>
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-mainTime"
                  data-tour-id="ModalMark-Column-Osnovnoe-11"
                >
                  Основное
                </YTableTh>
                <YTableTh
                  data-testid="ModalMark-Time3TableHeader-allTime"
                  data-tour-id="ModalMark-Column-ObscheeVremya-12"
                >
                  Общее время
                </YTableTh>
              </YHeadTableRow>
            </template>
            <template #body>
              <YTableRow data-testid="ModalMark-Time3TableBody-TableRow">
                <YTableTh
                  data-testid="ModalMark-TableTh-Na1Sht2"
                  data-tour-id="ModalMark-Column-Na1Sht-13"
                  style="height: 40px"
                >
                  На 1 шт
                </YTableTh>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-preTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(state.operationExecutionTime.preTime)
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-helperTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(
                      state.operationExecutionTime.helperTime
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-mainTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(
                      state.operationExecutionTime.mainTime
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time3TableData-mainTime"
                  style="padding: 4px 10px"
                  >{{
                    getDurationFromMinutes(
                      state.operationExecutionTime.preTime +
                        state.operationExecutionTime.helperTime +
                        state.operationExecutionTime.mainTime
                    )
                  }}</YTableTd
                >
              </YTableRow>
              <YTableRow data-testid="ModalMark-Time4TableBody-TableRow">
                <YTableTh
                  data-testid="ModalMark-TableTh-NaPartiyu2"
                  data-tour-id="ModalMark-Column-NaPartiyu-14"
                  style="height: 40px"
                >
                  На партию
                </YTableTh>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-preTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(state.operationExecutionTime.preTime)
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-helperTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(
                      state.operationExecutionTime.helperTime * state.actualKol
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-mainTime"
                  style="padding: 4px 10px"
                >
                  {{
                    getDurationFromMinutes(
                      state.executionTime -
                        state.operationExecutionTime.helperTime *
                          state.actualKol -
                        state.operationExecutionTime.preTime
                    )
                  }}
                </YTableTd>
                <YTableTd
                  data-testid="ModalMark-Time4TableData-mainTime"
                  style="padding: 4px 10px"
                >
                  {{ getDurationFromMinutes(+state.executionTime || 0) }}
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>
      </Accordion>

      <div
        class="fields-2"
        data-testid="ModalMark-Textarea-Section"
        style="margin-top: 20px"
      >
        <span data-testid="ModalMark-Note-Title">Описание/Примечание</span>
        <YTextarea
          v-model="state.description"
          class="description-textarea secondary"
          data-testid="ModalMark-Note-TextArea"
          data-tour-id="ModalMark-Field-VvediteOpisaniePrimechanie-1"
          maxlength="250"
          placeholder="Введите описание / примечание"
        />
      </div>
      <div
        v-if="props.update"
        class="fields-2"
        data-testid="ModalMark-History-Section"
      >
        <YButton
          data-testid="ModalMark-Button-History"
          data-tour-id="ModalMark-Button-IstoriyaIzmenenii-1"
          size="small"
          type="outline"
          @click="historyActions"
        >
          История изменений
        </YButton>
      </div>

      <div class="btn-control" data-testid="ModalMark-Button-Control">
        <YButton
          data-testid="ModalMark-Button-Cancel"
          data-tour-id="ModalMark-Button-Otmenit-2"
          type="outline"
          @click="closeModal"
        >
          Отменить
        </YButton>
        <YButton
          v-if="!props.update"
          data-testid="ModalMark-Button-Save"
          data-tour-id="ModalMark-Button-Sohranit-3"
          :disabled="!state.userId || !state.date || !state.actualKol"
          @click="save"
        >
          Сохранить
        </YButton>
        <YButton
          v-else
          data-testid="ModalMark-Button-Update"
          data-tour-id="ModalMark-Button-Obnovit-4"
          :disabled="!state.userId || !state.date || !state.actualKol"
          @click="fethUpdate"
        >
          Обновить
        </YButton>
      </div>
    </div>
    <Loader v-if="state.loader" />
    <ModalHistoryAction
      :data-testid="`ModalMark-ModalHistoryAction${props.markId}`"
      :entity-id="props.markId"
      :name="`Отметка о выполнении от ${getLocalDate(state.date, '-')}`"
      :open="state.isShowHistory"
      :type="ActionEntityTypes.mark"
      @unmount-close="state.isShowHistory = false"
    />
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalMarkTour } from './modal-mark.tour';
/**
 * [TemplateDiscovery]:
 * assembly/operation-assemble/3/Заготовительный-зачистная - Операция: Заготовительный-зачистная
 * [DiscoveryConditions]:
 * Кликнул на ячейку "Иконка ручки"
 */
import * as _ from 'lodash';
import { showMessage } from '@/utils';
import ModalHistoryAction from '@/components/Editor/ModalHistoryAction.vue';
import { computed, reactive, ref } from 'vue';
import { useOperationStore } from '@/stores/operation';
import useMarksApi from '@/api/marks';
import { useUsersStore } from '@/stores/users';
import { IModalMarkProps } from '@/components/Sclad/interfaces/interfaces';
import {
  ActionEntityTypes,
  leftToDoByMarks,
  moreMinusNum,
  openInNewTab,
  ProductionOperationType,
  QueueStatusEnum,
  returnKolvoCreateWorking,
  worksHors
} from '@pksep/zod-shared';
import Loader from '@/UI/Loader.vue';
import ModalRight from '@/UI/ModalRight.vue';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { getFirstTime } from '@pksep/yui';
import { useRouter } from 'vue-router';
import { BadRequestError, isHttpError } from '@pksep/reqi';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getDurationFromMinutes } from '@/utils/time';
import { watch } from 'vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';

const usersStore = useUsersStore();
const operationStore = useOperationStore();
const marksApi = useMarksApi();
const router = useRouter();

const props = withDefaults(defineProps<IModalMarkProps>(), {
  maxByComplect: null,
  update: false,
  isHideComplet: false,
  dataTestid: 'ModalMark'
});
const emit = defineEmits(['unmount', 'close']);

const defaultOptionResponsible = ref(null);

const dateCreatedMark = computed(() => {
  if (props.update && props.markId) {
    if (state?.izd?.createdAt) return getLocalDate(state.izd.createdAt);
  }

  return new Date().toLocaleString('ru-RU').split(',')[0];
});

const state = reactive({
  loader: false,
  currentMark: null,
  izd: null,
  objName: null,
  objMaxDet: 0,
  objMaKolInThisMark: 0,
  objKolvoCreateInOperation: 0,
  objKolvoAll: 0,
  minDet: 1,
  openModal: false,
  assembleId: null,
  metaloworkingId: null,
  typeIzdFromProps: null,
  description: '',
  userId: 0,
  kol: 1,
  actualKol: 1,
  quantityShipped: 0,
  brak: false,
  executionTime: 0,
  date: new Date(),
  operationId: null,
  userOptaions: [],
  objDesignation: '',
  historyActionName: computed((): any[] => [
    {
      key: 'Отметка о выполнении от',
      value: state.date
    }
  ]),
  operationExecutionTime: {
    preTime: 0,
    helperTime: 0,
    mainTime: 0
  },
  oldMainTime: 0,
  timeExecutionOneOperation: computed(
    (): number => _.round(state.executionTime / state.kol, 2) || 0
  ),

  isShowHistory: null,
  getUsers: computed(() => usersStore.getUsers),
  getTypeOperations: computed(() => operationStore.getTypeOperations)
});

/** Пересчитывает время партии с точностью, которая сохраняется в отметке. */
const recalculateExecutionTime = (): void => {
  // Подготовительное время учитывается один раз на партию.
  state.executionTime = _.round(
    (state.operationExecutionTime.mainTime +
      state.operationExecutionTime.helperTime) *
      state.actualKol +
      state.operationExecutionTime.preTime,
    2
  );
};

/** Обновляет время на единицу при ручном вводе времени партии. */
const handleChangeExecutionTime = (): void => {
  const { helperTime, preTime } = state.operationExecutionTime;
  const { executionTime, actualKol } = state;

  // Вычитаем подготовку и вспомогательное время из заданного итога партии.
  const mainTime = _.round(
    (executionTime - helperTime * actualKol - preTime) / actualKol,
    2
  );

  state.operationExecutionTime.mainTime = mainTime >= 0 ? mainTime : 0;

  if (mainTime < 0) {
    recalculateExecutionTime();
  }
};

const handleChangeActualKol = () => {
  if (state.operationExecutionTime.mainTime < 0) {
    state.operationExecutionTime.mainTime = 0;
    recalculateExecutionTime();
    return;
  }

  if (state.actualKol > 0) {
    recalculateExecutionTime();
  }
};

const filterUsers = (val: string): void => {
  state.userId = state.userOptaions.find(item => item.key === val)?.id || 0;
};

const closeModal = (): void => {
  state.openModal = false;
  setTimeout(() => emit('close'), 1);
};

const openChangeEntityPage = (): void => {
  switch (state.izd.entityType) {
    case ActionEntityTypes.detal:
      {
        const route = router.resolve({
          name: 'detal-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.product:
      {
        const route = router.resolve({
          name: 'product-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
    case ActionEntityTypes.cbed:
      {
        const route = router.resolve({
          name: 'cbed-edit',
          params: {
            copy: 'false',
            id: state.izd.entityId
          }
        });
        openInNewTab(route.fullPath);
      }
      break;
  }
};

const changeDatePicter = (date: Date): void => {
  state.date = date;
};

const historyActions = (): void => {
  state.isShowHistory = true;
};

/** Создаёт отметку и передаёт результат очереди потребителю формы. */
const save = async (): Promise<void> => {
  if (!state.minDet) return showMessage('', 'Вы выполнили все', 'w');
  if (state.objMaxDet < state.kol)
    return showMessage(
      '',
      `Вы указали слишком большое кол-во выполненных\n
						Максимальное кол-во выполненных не может быть более: ${state.objMaxDet}`,
      'w'
    );

  const data = {
    kol: +state.actualKol,
    brak: state.brak,
    date_build: getFirstTime(state.date),
    user_id: state.userId,
    oper_id: state.operationId,
    assemble_id: state.assembleId,
    description: state.description,
    metaloworking_id: state.metaloworkingId,
    operation_execution_time: state.operationExecutionTime,
    execution_time: _.round(+state.executionTime, 2),
    production_task_id: props.productionTaksId || null
  };

  state.loader = true;
  try {
    const res = await marksApi.fetchCreateMarks(data);

    // Ошибку очереди обрабатывает прежний catch формы; модель передаём только при успехе.
    if (res && res.status !== QueueStatusEnum.completed) {
      throw new BadRequestError(
        res.message || 'Произошла ошибка при создании отметки'
      );
    }

    if (res) showMessage('', 'Отметка успешно создана', 's');

    // Передаём снимок до сохранения для проверки остатка в открытой таблице.
    emit('unmount', res ? res.data : null, state.izd.current?.marks);
  } catch (error) {
    if (isHttpError) showMessage('', error.message, 'e');
  } finally {
    state.loader = false;
  }
  closeModal();
};

/** Обновляет отметку, закрывая форму только после успешного завершения. */
const fethUpdate = async (): Promise<void> => {
  if (!props.markId) return showMessage('', 'Произошла ошибка', 'e');
  state.loader = true;
  const res = await marksApi.fetchUpdateMarks({
    id: props.markId,
    kol: +state.actualKol,
    date_build: getFirstTime(state.date).toISOString(),
    description: state.description,
    user_id: state.userId,
    brak: state.brak,
    oper_id: state.operationId,
    operation_execution_time: JSON.stringify(state.operationExecutionTime),
    execution_time: _.round(+state.executionTime, 2)
  });

  // Сохраняем прежние уведомления и оставляем форму открытой при ошибке очереди.
  if (res?.status === QueueStatusEnum.completed) {
    showMessage('', 'Отметка успешно обновлена', 's');
  } else if (res) {
    showMessage('', 'Произошла ошибка при обновлении отметки', 'e');
  }

  state.loader = false;
  if (res?.status !== QueueStatusEnum.completed || !res.data) return;

  // Строка таблицы могла устареть после предыдущих частичных отметок.
  emit('unmount', res.data, state.izd.current?.marks);
  return closeModal();
};

const markActualisation = (): void => {
  if (!state.izd) closeModal();
  state.kol = moreMinusNum(
    state.currentMark.kol - state.currentMark.quantity_shipped
  );
  state.actualKol = state.currentMark.kol;
  state.quantityShipped = state.currentMark.quantity_shipped;
  state.brak = state.currentMark.brak;
  state.date = new Date(state.currentMark.date_build);

  state.executionTime = state.currentMark.execution_time || 0;
};

/** Загружает пользователей и данные формы через прежние API-маршруты. */
const init = async (): Promise<void> => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checkedCache: false });

  if (props.update) {
    if (!props.markId) return closeModal();
    state.izd = await marksApi.fetchOneMark(props.markId, false);

    if (!state.izd || !state.izd.current) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return closeModal();
    }

    state.currentMark = state.izd.current?.marks.find(
      mark => mark.id === Number(props.markId)
    );
    if (state.currentMark) {
      markActualisation();
    }
  } else {
    state.izd = await marksApi.fetchGetDataModelMarkObject({
      operationId: props.operationId,
      id: props.id,
      typeIzd: props.typeIzd,
      isIncludeBan: false
    });

    if (!state.izd) {
      state.loader = false;
      showMessage('', 'Информация по отметке не доступна', 'w');
      return closeModal();
    }
  }

  await operationStore.getAllTypeOperations();
  state.typeIzdFromProps = state.izd.typeIzd;
  state.operationExecutionTime.preTime = state.izd.current?.preTime || 0;
  state.operationExecutionTime.mainTime = state.izd.current?.mainTime || 0;
  state.oldMainTime = state.izd.current?.mainTime || 0;
  state.operationExecutionTime.helperTime = state.izd.current?.helperTime || 0;
  state.description = state.izd.current?.description || '';
  state.executionTime =
    state.izd.execution_time ?? worksHors(state.izd.current, state.actualKol);
  // Сортируем пользователей по отношению к операции
  const typeOperations = state.getTypeOperations.find(
    item => item.id === state.izd.tOperationId
  );

  if (typeOperations) {
    const userIds = typeOperations.users.map(user => user.id);

    const responsibleUsers = [];
    const otherUsers = [];

    for (const user of state.getUsers) {
      if (userIds.includes(user.id)) {
        responsibleUsers.push({ ...user, used: true });
      } else {
        otherUsers.push(user);
      }
    }

    state.userOptaions = [...responsibleUsers, ...otherUsers];
  }

  if (state.izd?.entityName) {
    state.objName = state.izd.entityName;
    state.objDesignation = state.izd.entityDesignation;
    if (state.typeIzdFromProps === ProductionOperationType.assembly) {
      state.assembleId = state.izd.id;
    } else {
      state.metaloworkingId = state.izd.id;
    }
  }

  const countCreate = returnKolvoCreateWorking(
    (state.izd?.current || state.izd).marks,
    false
  );
  const actualCreateByOrder = moreMinusNum(
    state.izd.kolvo_shipments - state.izd.kolvo_create
  );
  // Максимальное число которое может быть выполнено

  // Количество сделанных по операции
  state.objKolvoCreateInOperation = countCreate;
  // Количество всех сделанных по заказу
  state.objKolvoAll = actualCreateByOrder;

  updateObjMaxKolvo();

  state.operationId = state.izd.operation_id || state.izd.current?.id;

  if (state.objMaxDet <= 0) {
    state.minDet = 0;
  }

  if (props.markId) {
    state.izd.currentMarkUser = state.izd.current?.marks?.find(
      mark => mark.id === Number(props.markId)
    );
    state.userId = state.izd?.currentMarkUser?.user?.id || 1;
  } else {
    state.userId = state.userOptaions[0].id;
  }
  state.description = state.currentMark?.description || '';
  defaultOptionResponsible.value = state.userOptaions.find(
    val => val.id === state.userId
  )?.login;

  state.userOptaions = state.userOptaions.map(item => ({
    key: item.login,
    value: item.initial || item.login,
    used: !!item.used,
    id: item.id
  }));
  state.loader = false;
};

const updateObjMaxKolvo = () => {
  if (state.brak) {
    state.objMaxDet = state.objKolvoAll;
    return;
  }

  if (props.maxByComplect !== null) {
    state.objMaxDet = moreMinusNum(
      props.maxByComplect -
        state.izd.current.marks
          .filter(mark => mark.id !== Number(props.markId))
          .reduce((sum, mark) => {
            if (!mark.ban)
              sum += mark.brak
                ? 0
                : moreMinusNum(mark.kol - mark.quantity_shipped);
            return sum;
          }, 0)
    );
  } else if (props.markId) {
    state.objMaxDet =
      moreMinusNum(
        state.objKolvoAll -
          state.izd.current?.marks
            .filter(mark => mark.id !== Number(props.markId))
            .reduce((sum, mark) => {
              if (!mark.brak && !mark.ban)
                sum += moreMinusNum(mark.kol - mark.quantity_shipped);
              return sum;
            }, 0) || 0
      ) + state.quantityShipped;
  } else {
    state.objMaxDet =
      leftToDoByMarks(state.izd.current, state.izd) + state.quantityShipped;
  }
  if (state.objMaxDet === 0) {
    state.minDet = 0;
    state.actualKol = 0;
  }
};

watch(
  () => props.open,
  () => {
    state.openModal = props.open;

    if (props.open) {
      init();
    }
  }
);

const { startThisTour } = useTour('modal-mark-tour', modalMarkTour);
</script>

<style scoped>
span {
  font-size: 18px;
}
.modal-content {
  padding-bottom: 100px;
}
.block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--surface-input-secondary);
  margin-top: 20px;
}
.head-block {
  border-radius: 10px;
  padding: 20px;
  background-color: var(--surface-input-secondary);
  display: grid;
  gap: 15px;

  & > div {
    display: flex;
  }

  & span:not(.title) {
    hyphens: auto;
    word-break: break-word;
  }

  & .title {
    color: var(--text-brand);
    margin-right: 10px;
  }

  & .operations {
    display: flex;
    min-height: 28px;

    & .title {
      padding-top: 4px;
    }

    & .steps {
      display: flex;
      flex-wrap: wrap;
      column-gap: 5px;
      align-items: center;

      & .current {
        background-color: var(--table-surface-accent);
        color: var(--text-link);
        padding: 3px 8px;
        border-radius: 6px;
      }
    }
  }
}

.subtitle {
  display: block;
  margin-bottom: 15px;
  font-size: 18px;
}

.field {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
}

.modal-mark__executor {
  --width: fit-content;
}

.fields-2 {
  margin-top: 15px;
  & span {
    display: block;
    margin-bottom: 10px;
  }
}

.btn-control {
  position: fixed;
  width: 698px;
  height: 80px;
  bottom: 30px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  box-shadow: 0 0 22px 0 #00000012;
  border-radius: 10px;
  background-color: var(--surface-overlay);

  & button {
    margin: 0;
  }
}

h5 {
  font-weight: 400;
  font-size: 12px;
  margin: 0;

  & span {
    color: var(--status-errorDark);
    font-size: 12px;
  }
}

.table-td {
  text-align: center;
}

:deep(.accordion h3) {
  font-weight: 400 !important;
}

.modal-mark__calendar :deep(button button) {
  padding: 0;
}

.modal-mark__label {
  display: flex;
}

.modal-mark__calendar :deep(.date-picker-yui-kit__header-btn) {
  --header-padding: 9px 10px;
}
</style>
