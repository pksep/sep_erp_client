<template>
  <ModalRight
    class="modal-operation-by-pt"
    :data-testid
    :is-error="stateOperationByPt.isFetchError"
    :loader="state.loader"
    :open
    @unmount-close="$emit('unmount-close')"
    @unmount-end-animation="$emit('unmount-end-animation')"
    @unmount-refresh="init"
    @unmount-unmounted="$emit('unmount-unmounted')"
    data-tour-id="ModalOperationByPt-Main"
    @unmount-support="startThisTour"
  >
    <template #title>ПЗ по операциям</template>

    <template #default>
      <div
        class="modal-operation-by-pt__main"
        :data-testid="`${dataTestid}-Main`"
      >
        <div
          class="modal-operation-by-pt__info"
          :data-testid="`${dataTestid}-Main-Info`"
        >
          <RowLabel
            class="modal-operation-by-pt__label"
            :data-testid="`${dataTestid}-Main-Info-Name`"
          >
            <template #title> Операция: </template>

            <template #default>
              <div
                class="link"
                :data-testid="`${dataTestid}-Main-Info-Name-Link`"
                @click="handleClickOnName"
              >
                {{ state.name }}
              </div>
            </template>
          </RowLabel>

          <RowLabel
            v-if="props.entityType === StockOrderType.metall"
            class="modal-operation-by-pt__label modal-operation-by-pt__label_executer"
            :data-testid="`${dataTestid}-Main-Info-Executer`"
          >
            <template #title> Оборудование: </template>

            <template #default>
              <YBaseFilter
                class="modal-operation-by-pt__equipment-filter"
                is-search
                is-use-anchor
                :data-testid="`${dataTestid}-Main-Info-Executer-Filter`"
                :options="getMainEquipmentFilterOptions()"
                @change="
                  (id: string) => handleChangeExecuter(state.operationPosId, id)
                "
                @disabled-click="handleDisabledEquipmentOptionClick"
                data-tour-id="ModalOperationByPt-Filter-Vybrat-1"
              >
                <template #body="slotBodyProps">
                  <div
                    v-if="state.executerEntity"
                    class="modal-operation-by-pt__executer-wrapper"
                    :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Wrapper`"
                  >
                    <div
                      class="modal-operation-by-pt__executer link"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Executer`"
                      @click="handleClickOnExecuter()"
                    >
                      {{ state?.executerEntity?.label }}
                    </div>

                    <YButton
                      v-if="state.executerEntity"
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset`"
                      @click="
                        () => {
                          slotBodyProps.closeOpenList();
                        }
                      "
                      data-tour-id="ModalOperationByPt-Button-Deistvie1-1"
                    >
                      <YIcon
                        class="modal-operation-by-pt__executer-icon"
                        height="16"
                        name="reset"
                        width="16"
                        :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset-Icon`"
                      />
                    </YButton>
                  </div>

                  <div
                    v-else
                    class="modal-operation-by-pt__executer-empty"
                    :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty`"
                  >
                    <YButton
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty-Button`"
                      @click="slotBodyProps.closeOpenList"
                      data-tour-id="ModalOperationByPt-Button-Vybrat-2"
                    >
                      Выбрать
                    </YButton>
                  </div>
                </template>
              </YBaseFilter>
            </template>
          </RowLabel>

          <RowLabel
            v-else-if="props.entityType === StockOrderType.ass"
            class="modal-operation-by-pt__label modal-operation-by-pt__label_executer"
            :data-testid="`${dataTestid}-Main-Info-Executer`"
          >
            <template #title> Исполнитель: </template>

            <template #default>
              <YBaseFilter
                class="modal-operation-by-pt__equipment-filter"
                is-search
                is-use-anchor
                :data-testid="`${dataTestid}-Main-Info-Executer-Filter`"
                :options="stateUsers.options"
                @change="(id: string) => unmountUserModal(id)"
                data-tour-id="ModalOperationByPt-Filter-Vybrat-2"
              >
                <template #body="slotBodyProps">
                  <div
                    v-if="state.executerEntity"
                    class="modal-operation-by-pt__executer-wrapper"
                    :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Wrapper`"
                  >
                    <div
                      v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                      class="modal-operation-by-pt__executer link"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Executer`"
                      @click="handleClickOnExecuter()"
                    >
                      {{ state?.executerEntity?.label }}
                    </div>

                    <YButton
                      v-if="state.executerEntity"
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset`"
                      @click="
                        () => {
                          slotBodyProps.closeOpenList();
                        }
                      "
                      data-tour-id="ModalOperationByPt-Button-Deistvie3-3"
                    >
                      <YIcon
                        class="modal-operation-by-pt__executer-icon"
                        height="16"
                        name="reset"
                        width="16"
                        :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Reset-Icon`"
                      />
                    </YButton>
                  </div>

                  <div
                    v-else
                    class="modal-operation-by-pt__executer-empty"
                    :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty`"
                  >
                    <YButton
                      class="modal-operation-by-pt__executer-button"
                      size="little"
                      type="secondary"
                      :data-testid="`${dataTestid}-Main-Info-Executer-Filter-Empty-Button`"
                      @click="slotBodyProps.closeOpenList"
                      data-tour-id="ModalOperationByPt-Button-Vybrat-4"
                    >
                      Выбрать
                    </YButton>
                  </div>
                </template>
              </YBaseFilter>
            </template>
          </RowLabel>

          <RowLabel
            class="modal-operation-by-pt__label"
            :data-testid="`${dataTestid}-Main-Info-Ordered`"
          >
            <template #title> Заказано: </template>

            <template #default>
              {{ state.ordered }}
            </template>
          </RowLabel>

          <RowLabel
            class="modal-operation-by-pt__label"
            :data-testid="`${dataTestid}-Main-Info-TotalOrderedByPT`"
          >
            <template #title> Заказано по ПЗ: </template>

            <template #default>
              {{ state.totalOrdereByPT }}
            </template>
          </RowLabel>
        </div>

        <div
          class="modal-operation-by-pt__block"
          :data-testid="`${dataTestid}-Operation`"
        >
          <div
            class="modal-operation-by-pt__block-title"
            :data-testid="`${dataTestid}-Operation-Title`"
          >
            Операция
          </div>

          <YTable
            class="modal-operation-by-pt__table modal-operation-by-pt__table_operation"
            :data-testid="`${dataTestid}-Operation-Table`"
            :is-error="stateOperationByPt.isFetchError"
            @error-handler="init"
          >
            <template #head>
              <YHeadTableRow
                class="modal-operation-by-pt__head-row"
                :data-testid="`${dataTestid}-Operation-Table-Head`"
              >
                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_number"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThNumber`"
                  data-tour-id="ModalOperationByPt-Column-Pz-1"
                >
                  № ПЗ
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_time-to-prepare"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThTimeToPrepare`"
                  data-tour-id="ModalOperationByPt-Column-VremyaNaIzgotovlenieChMin-2"
                >
                  Время на изготовление ч/мин
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_main-time"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThMainTime`"
                  data-tour-id="ModalOperationByPt-Column-OsnovnoeVremya-3"
                >
                  Основное время
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_plan-time-before"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThPlanTimeBefore`"
                  data-tour-id="ModalOperationByPt-Column-RaschetnayaDataIzgotovleniyaNaPredOperaciyu-4"
                >
                  Расчётная дата изготовления на пред. операцию
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_start-time"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThStartTime`"
                  data-tour-id="ModalOperationByPt-Column-NachaloRabotPoOperacii-5"
                >
                  Начало работ по операции
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_required-time"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThRequiredTime`"
                  data-tour-id="ModalOperationByPt-Column-DataTrebuemoiGotovnostiNaOperaciyu-6"
                >
                  Дата требуемой готовности на операцию
                </YTableTh>

                <YTableTh
                  class="modal-operation-by-pt__th modal-operation-by-pt__th_plan-time"
                  :data-testid="`${dataTestid}-Operation-Table-Head-ThPlanTime`"
                  data-tour-id="ModalOperationByPt-Column-RaschetnayaDataIzgotovleniyaNaOperaciyu-7"
                >
                  Расчётная дата изготовления на операцию
                </YTableTh>
              </YHeadTableRow>
            </template>

            <template #body>
              <YTableRow
                class="modal-operation-by-pt__row"
                :data-testid="`${dataTestid}-Operation-Table-Row`"
              >
                <!-- № ПЗ -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThNumber`"
                >
                  <ProductionTaskNumber
                    :production-task-id="state.operationEnitity.ptId"
                  />
                </YTableTd>

                <!-- Время на изготовление ч/мин -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThTimeToPrepare`"
                >
                  {{ getTimeFromMinute(state.operationEnitity.timeToPrepare) }}
                </YTableTd>

                <!-- Основное время -->
                <YTableTd
                  class="modal-operation-by-pt__td link center"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThMainTime`"
                  @click="handleClickOnMainTime"
                >
                  {{ getTimeFromMinute(state.operationEnitity.mainTime) }}
                </YTableTd>

                <!-- Дата планируемой готовности на пред. операцию -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThPlanTimeBefore`"
                >
                  {{
                    getLocalDateAndTime(
                      state.operationEnitity.planedTimePrev,
                      true
                    )
                  }}
                </YTableTd>

                <!-- Начало работ по операции -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :class="[
                    getStartTimeClass(
                      state.operationEnitity.startTime,
                      state.operationEnitity.firstPlanReadyDate
                    )
                  ]"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThStartTime`"
                >
                  {{
                    getLocalDateAndTime(state.operationEnitity.startTime, true)
                  }}

                  <TableTimeAttentionIcon
                    v-if="
                      getStartTimeClass(
                        state.operationEnitity.startTime,
                        state.operationEnitity.firstPlanReadyDate
                      )
                    "
                    class="modal-operation-by-pt__icon_time"
                    :data-testid="`${dataTestid}-Operation-Table-Row-ThStartTime-AttentionIcon`"
                    :tooltip="
                      getDateTooltip([
                        [
                          getCheckOverlayStartTime(
                            state.operationEnitity.startTime,
                            state.operationEnitity.firstPlanReadyDate
                          ),
                          DateAlertMessage.earlyStartTimeOperation
                        ],
                        [
                          getCheckLateStartTime(
                            state.operationEnitity.startTime
                          ),
                          DateAlertMessage.earlyStartTime
                        ]
                      ])
                    "
                  />
                </YTableTd>

                <!-- Дата требуемой готовности на операцию -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThRequiredTime`"
                >
                  {{
                    getLocalDateAndTime(
                      state.operationEnitity.requiredTime,
                      true
                    )
                  }}
                </YTableTd>

                <!-- Дата планируемой готовности на операцию -->
                <YTableTd
                  class="modal-operation-by-pt__td center"
                  :class="[
                    getAlertDateClass(
                      state.operationEnitity.planedTime,
                      state.operationEnitity.requiredTime
                    )
                  ]"
                  :data-testid="`${dataTestid}-Operation-Table-Row-ThPlanTime`"
                >
                  {{
                    getLocalDateAndTime(state.operationEnitity.planedTime, true)
                  }}

                  <TableTimeAttentionIcon
                    v-if="
                      getAlertDateClass(
                        state.operationEnitity.planedTime,
                        state.operationEnitity.requiredTime
                      )
                    "
                    class="modal-operation-by-pt__icon_time"
                    position="bottom-right"
                    :data-testid="`${dataTestid}-Operation-Table-Row-ThPlanTime-AttentionIcon`"
                    :tooltip="
                      getDateTooltip([
                        [
                          getAlertDateClass(
                            state.operationEnitity.planedTime,
                            state.operationEnitity.requiredTime
                          ),
                          DateAlertMessage.latePlaned
                        ]
                      ])
                    "
                  />
                </YTableTd>
              </YTableRow>
            </template>
          </YTable>
        </div>

        <Accordion
          title="Остальной технологический процесс"
          :data-testid="`${dataTestid}-Operation-Accordion`"
          :type="AccordionTypeEnum.minor"
        >
          <OperationByPTTable
            class="modal-operation-by-pt__table"
            :data-testid="`${dataTestid}-OperationByPT-Table`"
            :is-fetch-error="stateOperationByPt.isFetchError"
            :items="stateOperationByPt.items"
            :production-task-id="props.productionTaskId"
            :type="entityType"
            @unmount-change-executer="unmountChangeExecuter"
            @unmount-refresh="init"
            @unmount-reset-executer="unmountResetExecuter"
          />
        </Accordion>
      </div>

      <ModalTechProcess
        :data-testid="`${dataTestid}-ModalTechProcess`"
        :open="state.isShowTechProcessModal"
        :tech-process-id="state.techProcessId"
        @unmount-close="unmountCloseModal"
      />

      <ModalInformation
        :id="state.selectedId"
        :data-testid="`${dataTestid}-ModalInformation`"
        :open="state.isShowEquipmentModal"
        @unmount-close="unmountCloseModal"
      />

      <ModalUserInfo
        :id="state.selectedId"
        :data-testid="`${dataTestid}-ModalUserInfo`"
        :open="state.isShowUserModal"
        @unmount-close="unmountCloseModal"
      />
    </template>

    <template #bottom>
      <div
        class="modal-operation-by-pt__bottom"
        :data-testid="`${dataTestid}-Bottom`"
      >
        <YButton
          class="modal-operation-by-pt__button"
          type="outline"
          :data-testid="`${dataTestid}-Bottom-Cancel`"
          @click="$emit('unmount-close')"
          data-tour-id="ModalOperationByPt-Button-Zakryt-5"
        >
          Закрыть
        </YButton>
      </div>
    </template>
  </ModalRight>
</template>

<script setup lang="ts">
import { useTour } from '@/extensions/use-tour';
import { modalOperationByPtTour } from './modal-operation-by-pt.tour';
import useProductionTask from '@/api/production-task';
import ModalTechProcess from '@/components/BaseDetal/ModalTechProcess.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import useOperationByPtTable from '@/components/ProductionTask/extensions/use-operation-by-pt-table';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import {
  IExecutiveTableItemAbstact,
  IModalOperationByPt
} from '@/components/ProductionTask/interface';
import OperationByPTTable from '@/components/ProductionTask/OperationByPTTable.vue';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import Accordion from '@/UI/Accordion/Accordion.vue';
import { AccordionTypeEnum } from '@/UI/Accordion/enum';
import { IYModalEmit } from '@/UI/interfaces/interfaces';
import RowLabel from '@/UI/Labels/RowLabel.vue';
import ModalRight from '@/UI/ModalRight.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { showMessage } from '@/utils/helpers/show-message';
import { isAbortError } from '@/utils/helpers/is-abort-error';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import { DateAlertMessage } from '@/utils/enums';
import { getTimeFromMinute } from '@/utils/time';
import { isClientError } from '@pksep/reqi';
import { EntityTypes, openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { useRouter } from 'vue-router';
import { EMPLOYEES_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';

const { state: stateOperationByPt, fetchTaskByOperation } =
  useOperationByPtTable({
    decorators: {
      fetch(calle) {
        return async () => {
          try {
            state.loader = true;
            return await calle();
          } finally {
            state.loader = false;
          }
        };
      }
    }
  });

const router = useRouter();

const {
  state: stateEquipment,
  resetParams,
  loadEquipmentForFilter,
  getEquipmentById
} = useEquipemntesFilter();

const {
  loadUsersForFilter,
  state: stateUsers,
  resetParams: resetParamsUsers
} = useUsersFilter();

const {
  fetchSetEquipmentToProductionTaskItem,
  fetchSetResponsibleToProductionTaskItem
} = useProductionTask();

const props = defineProps<IModalOperationByPt>();

const emit = defineEmits<IYModalEmit>();

const state = reactive<{
  name: string;
  ordered: number;
  totalOrdereByPT: number;
  typeEntity: EntityTypes;
  loader: boolean;
  typeOperationId: number;
  operationPosId: number;
  techProcessId: number;
  operationEnitity: {
    ptId: number;
    id: number;
    timeToPrepare: number;
    mainTime: number;
    planedTimePrev: string;
    planedTime: string;
    requiredTime: string;
    startTime: string;
    firstPlanReadyDate: string;
  };
  isShowTechProcessModal: boolean;
  isShowAssembleOperationPathModal: boolean;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  isShowChooseUserModal: boolean;
  selectedId: number;
  executerEntity: IExecutiveTableItemAbstact | null;
  executerType: ExecutiveTypeEnum | null;
}>({
  name: '',
  ordered: 0,
  totalOrdereByPT: 0,
  typeEntity: EntityTypes.detal,
  loader: false,
  typeOperationId: null,
  techProcessId: null,
  operationPosId: null,
  isShowAssembleOperationPathModal: false,
  isShowTechProcessModal: false,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  isShowChooseUserModal: false,
  selectedId: null,
  executerEntity: null,
  executerType: null,
  operationEnitity: {
    ptId: null,
    id: null,
    mainTime: 0,
    planedTime: '',
    planedTimePrev: '',
    requiredTime: '',
    startTime: '',
    firstPlanReadyDate: '',
    timeToPrepare: 0
  }
});

const unmountCloseModal = (): void => {
  state.isShowAssembleOperationPathModal = false;
  state.isShowTechProcessModal = false;
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.selectedId = null;
};

/**
 * Обрабатывает событие выбора из таблицы
 *
 * Заменяет значение исполнителя (оборудование) в задаче
 * @param idTask
 */
const unmountChangeExecuter = (
  operationPosId: number,
  executerId: number,
  executerLabel: string
): void => {
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;

  try {
    if (task.executerType === ExecutiveTypeEnum.equipment) {
      changeEquipmentInPosition(task.operationPosId, executerId);
      task.equipmentId = executerId;
    }

    if (task.executerType === ExecutiveTypeEnum.user) {
      changeResponsibleInPosition(task.operationPosId, executerId);
      task.userId = executerId;
    }

    task.executerEntity = {
      id: executerId,
      label: executerLabel
    };

    if (operationPosId === state.operationPosId) {
      state.executerEntity = {
        id: executerId,
        label: executerLabel
      };
    }
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }

    throw error;
  }
};

/**
 * Сбрасывает исполнителя задачи (оборудование)
 * @param idTask
 */
const unmountResetExecuter = async (operationPosId: number): Promise<void> => {
  // Находим позицию
  const task = stateOperationByPt.items
    .flatMap(item => item.operations)
    .find(item => item.operationPosId === operationPosId);

  if (!task) return;
};

/**
 * Обрабатывает выбор исполнителя и отправляет данные в родительский компонент
 * @param user
 */
const unmountUserModal = async (userId: string) => {
  if (+userId === state.executerEntity?.id) return;

  const userOption = stateUsers.options.find(user => user.key === userId);

  if (!userOption) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  try {
    await changeResponsibleInPosition(state.operationPosId, +userId);

    state.executerEntity = {
      id: +userId,
      label: userOption.value
    };

    const task = stateOperationByPt.items
      .flatMap(item => item.operations)
      .find(item => item.operationPosId === state.operationPosId);

    if (!task) return;

    task.executerEntity = {
      id: +userId,
      label: userOption.value
    };
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    } else {
      throw error;
    }
  }
};

/**
 * Возвращает операции текущей позиции ПЗ.
 *
 * @returns Список операций текущей позиции или пустой массив.
 */
const getCurrentPtOperations = () => {
  // Ищем группу операций по id текущего ПЗ из основной операции модалки.
  const currentPt = stateOperationByPt.items.find(
    item => item.id === state.operationEnitity.ptId
  );

  // Если группа еще не загружена, блокировать оборудование нечем.
  return currentPt?.operations || [];
};

/**
 * Проверяет, нужно ли заблокировать оборудование в верхнем фильтре.
 *
 * @param equipmentId - Id оборудования из option.
 * @returns true, если оборудование выбрано в другой операции текущей позиции.
 */
const isMainEquipmentOptionDisabled = (equipmentId: number): boolean => {
  // Для не metall-режима правило блокировки оборудования не применяется.
  if (props.entityType !== StockOrderType.metall) return false;

  // Текущее оборудование открытой операции должно оставаться доступным.
  if (state.executerEntity?.id === equipmentId) return false;

  // Блокируем станок, если он уже выбран в другой операции текущей позиции.
  return getCurrentPtOperations().some(
    operation =>
      operation.operationPosId !== state.operationPosId &&
      operation.equipmentId === equipmentId
  );
};

/**
 * Возвращает options оборудования для верхнего фильтра с disabled-статусом.
 *
 * @returns Options оборудования с учетом занятости внутри текущей позиции.
 */
const getMainEquipmentFilterOptions = () => {
  // Берем options по типу текущей операции модалки.
  const equipmentOptions =
    stateEquipment.optionsByTypeOperationId[state.typeOperationId] || [];

  // Создаем новый массив, чтобы disabled пересчитывался при изменениях операций.
  return equipmentOptions.map(option => ({
    ...option,
    // Сохраняем внешний disabled и добавляем запрет по занятости оборудования.
    disabled: option.disabled || isMainEquipmentOptionDisabled(+option.key)
  }));
};

/**
 * Показывает предупреждение при клике по заблокированному оборудованию.
 *
 * @param equipmentId - Id оборудования, по которому кликнул пользователь.
 */
const handleDisabledEquipmentOptionClick = (equipmentId: string): void => {
  // Находим название оборудования в кеше фильтра или используем общий текст.
  const equipmentLabel = getEquipmentById(equipmentId)?.name || 'Оборудование';

  // Показываем причину, почему option недоступна для выбора.
  showMessage(
    '',
    `Нельзя выбрать ${equipmentLabel}, т.к. используется в другой операции`,
    'w'
  );
};

const handleChangeExecuter = async (
  operationPosId: number,
  executerId: string
): Promise<void> => {
  if (+executerId === state.executerEntity?.id) return;

  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  try {
    await changeEquipmentInPosition(operationPosId, +executerId);

    state.executerEntity = {
      id: +executerId,
      label: executer.name
    };

    const task = stateOperationByPt.items
      .flatMap(item => item.operations)
      .find(item => item.operationPosId === operationPosId);

    if (!task) return;

    task.equipmentId = +executerId;
    task.executerEntity = {
      id: +executerId,
      label: executer.name
    };
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    } else {
      throw error;
    }
  }
};

/**
 * Открывает страницу производственных заданий по основной операции модалки.
 */
const handleClickOnName = (): void => {
  // Без типа операции маршрут не сможет загрузить список ПЗ.
  if (!state.typeOperationId) {
    showMessage('', 'Не возможно перейти к ПЗ по операции', 'w');
    return;
  }

  // Для металлообработки используется отдельное представление ПЗ по операции.
  if (props.entityType === StockOrderType.metall) {
    const route = router.resolve({
      name: 'task-by-toperation-metalloworking',
      query: {
        tOperationId: state.typeOperationId
      }
    });

    // Сохраняем привычное открытие связанной страницы в новой вкладке.
    openInNewTab(route.fullPath);
    return;
  }

  // Для сборочных операций открываем общую страницу ПЗ по операции.
  const route = router.resolve({
    name: 'production-task-by-toperation',
    query: {
      tOperationId: state.typeOperationId
    }
  });

  // Сохраняем привычное открытие связанной страницы в новой вкладке.
  openInNewTab(route.fullPath);
};

/**
 * Открывает страницу ПЗ по исполнителю основной операции.
 *
 * Для пользователя открывает ПЗ по пользователю, для оборудования — ПЗ по
 * оборудованию.
 */
const handleClickOnExecuter = (): void => {
  // Ссылка отображается только для назначенного исполнителя.
  if (!state.executerEntity) return;

  // Оборудование ведет на профильную страницу ПЗ по оборудованию.
  if (state.executerType === ExecutiveTypeEnum.equipment) {
    const route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: 'null',
        equipmentId: state.executerEntity.id
      }
    });

    // Открываем связанную страницу в новой вкладке.
    openInNewTab(route.fullPath);
    return;
  }

  // Пользователь ведет на страницу его производственных заданий.
  const route = router.resolve({
    name: 'task-by-user',
    params: {
      taskId: 'null',
      userId: state.executerEntity.id
    }
  });

  // Открываем связанную страницу в новой вкладке.
  openInNewTab(route.fullPath);
};

const handleClickOnMainTime = (): void => {
  state.isShowTechProcessModal = true;
};

/**
 * Изменяет оборудование в позиции задачи
 * @param operationPosId
 * @param equipmentId
 */
const changeEquipmentInPosition = async (
  operationPosId: number,
  equipmentId: number | null
): Promise<void> => {
  try {
    await fetchSetEquipmentToProductionTaskItem(operationPosId, equipmentId);
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  }
};

const changeResponsibleInPosition = async (
  operationPosId: number,
  responsibleId: number | null
): Promise<void> => {
  try {
    await fetchSetResponsibleToProductionTaskItem({
      productionPosId: operationPosId,
      userId: responsibleId
    });
  } catch (error) {
    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  }
};

const handleCloseModal = (): void => {
  emit('unmount-close');
};

/**
 * Сбрасывает состояние модального окна
 */
const reset = (): void => {
  // Сбрасываем ошибку обеих таблиц при полном закрытии модального окна.
  stateOperationByPt.isFetchError = false;
  state.name = '';
  state.ordered = 0;
  state.totalOrdereByPT = 0;
  stateOperationByPt.items = [];
  state.typeOperationId = null;
  state.techProcessId = null;
  state.operationEnitity = {
    id: null,
    ptId: null,
    mainTime: 0,
    planedTime: '',
    startTime: '',
    planedTimePrev: '',
    requiredTime: '',
    firstPlanReadyDate: '',
    timeToPrepare: 0
  };

  state.executerEntity = null;
  resetParams();
  resetParamsUsers();
};

/**
 * Инициализирует модальное окно
 */
const init = async (): Promise<void> => {
  if (!props.entityId || !props.entityType || !props.operationId) {
    showMessage('', 'Нет данных', 'w');
    handleCloseModal();
    return;
  }

  try {
    const res = await fetchTaskByOperation(
      props.entityId,
      props.entityType,
      props.operationId,
      props.productionTaskId
    );

    // Composable уже показал ошибку и сохранил текущие строки.
    if (!res) return;

    state.name = res.mainEntity.name;
    state.ordered = res.mainEntity.ordered;
    state.totalOrdereByPT = res.mainEntity.orderedByTask;
    state.typeEntity = res.mainEntity.type;
    state.typeOperationId = res.mainEntity.typeOperationId;
    state.operationEnitity = {
      id: res.mainEntity.id,
      ptId: res.mainEntity.productionTaskId,
      mainTime: res.mainEntity.mainTime,
      planedTime: res.mainEntity.calculateNeedsTime,
      requiredTime: res.mainEntity.calculatedCreateTime,
      planedTimePrev: res.mainEntity.prevСalculateNeedsTime,
      startTime: res.mainEntity.startTime,
      timeToPrepare: res.mainEntity.createTime,
      firstPlanReadyDate: res.mainEntity.firstPlanReadyDate
    };
    state.operationPosId = res.mainEntity.operationPositionId;
    state.techProcessId = res.mainEntity.techProcessIds;

    if (props.entityType === StockOrderType.metall) {
      loadEquipmentForFilter(state.typeOperationId);
    } else {
      loadUsersForFilter(state.typeOperationId);
    }

    if (props.entityType === StockOrderType.metall) {
      if (res.mainEntity.equipment)
        state.executerEntity = {
          id: res.mainEntity.equipment.id,
          label: res.mainEntity.equipment.name
        };

      state.executerType = ExecutiveTypeEnum.equipment;
    } else {
      if (res.mainEntity.user)
        state.executerEntity = {
          id: res.mainEntity.user.id,
          label: res.mainEntity.user.login
        };

      state.executerType = ExecutiveTypeEnum.user;
    }
  } catch (error) {
    // Отмененный запрос не должен отображаться как ошибка таблиц.
    if (isAbortError(error)) return;

    // Любая ошибка подготовки ответа относится к обеим таблицам модального окна.
    stateOperationByPt.isFetchError = true;

    if (isClientError(error)) {
      showMessage('', error.message, 'e');
      return;
    }
  }
};
watch(
  () => props.open,
  () => {
    if (props.open) {
      init();
    } else {
      reset();
    }
  }
);

const { startThisTour } = useTour(
  'modal-operation-by-pt-tour',
  modalOperationByPtTour
);
</script>

<style scoped>
.modal-operation-by-pt {
  max-width: 1140px;
  width: 100%;
}

.modal-operation-by-pt__main {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.modal-operation-by-pt__block,
.modal-operation-by-pt__info {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.modal-operation-by-pt__block-title {
  font-size: 18px;
  color: var(--text-primary);
}

.modal-operation-by-pt__table {
  max-width: 1050px;
}

.modal-operation-by-pt__bottom {
  display: flex;
  justify-content: center;
}

.modal-operation-by-pt__table_operation {
  width: 100%;
  max-width: 1080px;
}

th.modal-operation-by-pt__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.modal-operation-by-pt .modal-operation-by-pt__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.modal-operation-by-pt__th_number {
  width: 100px;
}

.modal-operation-by-pt__th_time-to-prepare,
.modal-operation-by-pt__th_main-time,
.modal-operation-by-pt__th_start-time,
.modal-operation-by-pt__th_required-time,
.modal-operation-by-pt__th_plan-time {
  width: 100px;
}

.modal-operation-by-pt__th_plan-time-before {
  width: 100px;
}

.modal-operation-by-pt__td {
  position: relative;
}

.modal-operation-by-pt__td:has(.modal-operation-by-pt__icon_time) {
  height: 70px;
}

.modal-operation-by-pt__executer-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
}

.modal-operation-by-pt__label_executer {
  align-items: center;
}

.modal-operation-by-pt__label_executer :deep(.row-label__label) {
  align-self: auto;
}

.modal-operation-by-pt__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}
</style>
