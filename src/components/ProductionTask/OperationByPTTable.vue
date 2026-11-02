<template>
  <YTable
    class="operation-by-pt-table"
    :data-testid
    :is-error="props.isFetchError"
    @error-handler="unmountRefresh"
  >
    <template #head>
      <YHeadTableRow
        class="operation-by-pt-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_number"
          data-tour-id="OperationByPTTable-Column-Pz-1"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <TableThSort
          v-model="state.sortDescOrdered"
          class="operation-by-pt-table__th operation-by-pt-table__th_ordered-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThOrderedByPT`"
          @unmount-change="handleChangeSort('orderedByPt')"
        >
          Заказано по ПЗ
        </TableThSort>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_name"
          data-tour-id="OperationByPTTable-Column-NaimenovanieOperacii-2"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_executer"
          data-tour-id="OperationByPTTable-Column-User"
          :data-testid="`${dataTestid}-HeadRow-ThUser`"
        >
          Исполнитель
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_executer"
          data-tour-id="OperationByPTTable-Column-Stolbec3-3"
          :data-testid="`${dataTestid}-HeadRow-ThEquipment`"
        >
          Оборудование
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_time-per-item"
          data-tour-id="OperationByPTTable-Column-VremyaVypolneniya1ShtChMin-4"
          :data-testid="`${dataTestid}-HeadRow-ThTimePerItem`"
        >
          Время выполнения 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_complited"
          data-tour-id="OperationByPTTable-Column-SdelanoPoPz-5"
          :data-testid="`${dataTestid}-HeadRow-ThComplited`"
        >
          Сделано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_calculated-start-time"
          data-tour-id="OperationByPTTable-Column-RaschetnoeNachaloRabot-6"
          :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTime`"
        >
          Расчетное начало работ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_start-time"
          data-tour-id="OperationByPTTable-Column-NachaloRabotPoOperacii-7"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_delay"
          :data-testid="`${dataTestid}-HeadRow-ThReadinessDelay`"
        >
          Просрочка готовности начала работ, ч
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_delay"
          :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTimeDelay`"
        >
          Просрочка расчётного начала работ, ч
        </YTableTh>

        <TableThSort
          v-model="state.sortDescRequiredTime"
          class="operation-by-pt-table__th operation-by-pt-table__th_required-time"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredTime`"
          @unmount-change="handleChangeSort('requiredTime')"
        >
          <YTooltip
            class="operation-by-pt-table__tooltip"
            hint="Дата требуемой готовности на операцию"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThRequiredTime-Tooltip`"
          >
            Дата требуемой готовности на операцию
          </YTooltip>
        </TableThSort>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_plan-time"
          data-tour-id="OperationByPTTable-Column-RaschetnayaDataIzgotovleniyaNaOperaciyuNaOperaciyu-8"
          :data-testid="`${dataTestid}-HeadRow-ThPlanTime`"
        >
          <YTooltip
            class="operation-by-pt-table__tooltip"
            hint="Расчётная дата изготовления на операцию на операцию"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThPlanTime-Tooltip`"
          >
            Расчётная дата изготовления на операцию на операцию
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_delay"
          :data-testid="`${dataTestid}-HeadRow-ThProductionDelay`"
        >
          Просрочка изготовления, ч
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="pt in displayItems" :key="pt.id">
        <YTableRow
          v-for="(operation, rowIndex) in pt.rows"
          :key="operation.rowKey"
          class="operation-by-pt-table__row operation-by-pt-table__row_operation"
          :class="{
            'operation-by-pt-table__row_active':
              pt.id === props.productionTaskId
          }"
          :data-testid="`${dataTestid}-RowOperation-${pt.id}`"
        >
          <!-- № ПЗ -->
          <YTableTd
            v-if="rowIndex === 0"
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-Row-${pt.id}-Number`"
            :rowspan="pt.rows.length"
          >
            <button
              v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
              class="operation-by-pt-table__task-button link"
              type="button"
              @click="handleOpenProductionTask(pt.id)"
            >
              <ProductionTaskNumber :production-task-id="pt.id" />
            </button>
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            v-if="rowIndex === 0"
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
            :rowspan="pt.rows.length"
          >
            {{ pt.orderedByPt }}
          </YTableTd>
          <!-- Наименование операции -->
          <YTableTd
            v-if="operation.isFirstOperationRow"
            class="operation-by-pt-table__td link"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Name`"
            :rowspan="operation.operationRowspan"
            @click="handleClickOnName(operation)"
          >
            {{ operation.name }}
          </YTableTd>

          <!-- Исполнитель и оборудование редактируются независимо в соседних ячейках. -->
          <component
            :is="operationPath ? ProductionTaskExecuterCell : TableTd"
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-${operation.rowKey}-User`"
            v-bind="operationPath ? { splitLabel: 'Разделить операцию' } : {}"
            @split="handleOpenSplit(pt, operation)"
          >
            <YBaseFilter
              class="operation-by-pt-table__equipment-filter"
              data-tour-id="OperationByPTTable-Filter-Vybrat-2"
              is-search
              is-use-anchor
              :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter`"
              :options="getUserFilterOptions(pt, operation)"
              @change="
                (id: string) =>
                  handleChangeUser(
                    operation.operationPosId,
                    id,
                    operation.assignment?.id
                  )
              "
              @disabled-click="handleDisabledUserOptionClick"
              @unmount-open.once="
                handleLoadOptionsUsers(operation.typeOperationId)
              "
            >
              <template #body="slotBodyProps">
                <div
                  v-if="getOperationResource(operation, ExecutiveTypeEnum.user)"
                  class="operation-by-pt-table__executer-wrapper"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Wrapper`"
                >
                  <div
                    v-permission-disabled="EMPLOYEES_VIEW_PERMISSION"
                    class="operation-by-pt-table__executer link"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Executer`"
                    @click="
                      handleClickOnExecuter(operation, ExecutiveTypeEnum.user)
                    "
                  >
                    {{
                      getOperationResource(operation, ExecutiveTypeEnum.user)
                        ?.label
                    }}
                    <span
                      v-if="
                        operation.operationRowspan > 1 && operation.assignment
                      "
                    >
                      ({{ operation.assignment.quantity }}/{{
                        operation.assignment.countCreated
                      }})
                    </span>
                  </div>

                  <YButton
                    class="operation-by-pt-table__executer-button"
                    data-tour-id="OperationByPTTable-Button-Deistvie3-3"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Reset`"
                    @click="
                      () => {
                        slotBodyProps.closeOpenList();
                      }
                    "
                  >
                    <YIcon
                      class="operation-by-pt-table__executer-icon"
                      height="16"
                      name="reset"
                      width="16"
                      :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Reset-Icon`"
                    />
                  </YButton>
                </div>

                <div
                  v-else
                  class="operation-by-pt-table__executer-empty"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Empty`"
                >
                  <YButton
                    class="operation-by-pt-table__executer-button"
                    data-tour-id="OperationByPTTable-Button-Vybrat-4"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-User-Filter-Empty-Button`"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>
          </component>
          <ProductionTaskExecuterCell
            class="operation-by-pt-table__td"
            :data-testid="
              operation.assignment
                ? `${dataTestid}-Assignment-${operation.assignment.id}-Execution`
                : `${dataTestid}-RowOperation-${pt.id}-Execution`
            "
            :split-disabled-reason="
              operationPath ? '' : getSplitDisabledReason(pt)
            "
            :split-label="operationPath ? 'Разделить операцию' : 'Разделить ПЗ'"
            @split="handleOpenSplit(pt, operation)"
          >
            <YBaseFilter
              class="operation-by-pt-table__equipment-filter"
              data-tour-id="OperationByPTTable-Filter-Vybrat-1"
              is-search
              is-use-anchor
              :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter`"
              :options="getEquipmentFilterOptions(pt, operation)"
              @change="
                (id: string) =>
                  handleChangeExecuter(
                    operation.operationPosId,
                    id,
                    operation.assignment?.id
                  )
              "
              @disabled-click="handleDisabledEquipmentOptionClick"
              @unmount-open.once="
                handleLoadOptionsEquipment(operation.typeOperationId)
              "
              @unmount-pagination="paginate(operation.typeOperationId)"
            >
              <template #body="slotBodyProps">
                <div
                  v-if="
                    getOperationResource(operation, ExecutiveTypeEnum.equipment)
                  "
                  class="operation-by-pt-table__executer-wrapper"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Wrapper`"
                >
                  <div
                    class="operation-by-pt-table__executer link"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Executer`"
                    @click="
                      handleClickOnExecuter(
                        operation,
                        ExecutiveTypeEnum.equipment
                      )
                    "
                  >
                    {{
                      getOperationResource(
                        operation,
                        ExecutiveTypeEnum.equipment
                      )?.label
                    }}
                    <span
                      v-if="
                        operation.operationRowspan > 1 && operation.assignment
                      "
                    >
                      ({{ operation.assignment.quantity }}/{{
                        operation.assignment.countCreated
                      }})
                    </span>
                  </div>

                  <YButton
                    class="operation-by-pt-table__executer-button"
                    data-tour-id="OperationByPTTable-Button-Deistvie1-1"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Reset`"
                    @click="
                      () => {
                        slotBodyProps.closeOpenList();
                      }
                    "
                  >
                    <YIcon
                      class="operation-by-pt-table__executer-icon"
                      height="16"
                      name="reset"
                      width="16"
                      :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Reset-Icon`"
                    />
                  </YButton>
                </div>

                <div
                  v-else
                  class="operation-by-pt-table__executer-empty"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Empty`"
                >
                  <YButton
                    class="operation-by-pt-table__executer-button"
                    data-tour-id="OperationByPTTable-Button-Vybrat-2"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Equipment-Filter-Empty-Button`"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>
          </ProductionTaskExecuterCell>

          <!-- Время выполнения 1 шт ч/мин -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-TimePerItem`"
          >
            {{ getTimeFromMinute(operation.timeToPrepare) }}
          </YTableTd>

          <!-- Сделано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
          >
            {{ operation.complited }}
          </YTableTd>

          <!-- Расчетное начало работ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-CalculateStartTime`"
          >
            {{ getLocalDateAndTime(operation.calculateStartTime, true) }}
          </YTableTd>

          <!-- Начало работ по операции -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :class="[
              getOperationStartAlert(
                operation.startTime,
                operation.previousOperationEndTime,
                false,
                operation.workStartReadinessDelay
              ).className,
              getCalculationBorder(operation)
            ]"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-StartTime`"
          >
            {{
              operation.startTime
                ? getLocalDateAndTime(operation.startTime, true)
                : '-'
            }}

            <OperationPathStartTimeControl
              v-if="operationPath"
              :assignment-id="operation.assignment?.id"
              :operation="{
                operationPositionId: operation.operationPosId,
                startTime: operation.startTime,
                workStartCalcType: operation.workStartCalcType,
                isManualStartTime: operation.isManualStartTime,
                isRelevance: operation.isRelevant
              }"
              @unmount-refresh="unmountRefresh"
            />
            <TableTimeAttentionIcon
              v-if="
                getOperationStartAlert(
                  operation.startTime,
                  operation.previousOperationEndTime,
                  false,
                  operation.workStartReadinessDelay
                ).tooltip
              "
              class="operation-by-pt-table__icon_time"
              :tooltip="
                getOperationStartAlert(
                  operation.startTime,
                  operation.previousOperationEndTime,
                  false,
                  operation.workStartReadinessDelay
                ).tooltip
              "
            />
          </YTableTd>

          <!-- Просрочка готовности начала работ, ч -->
          <YTableTd
            v-number-colored.isPositive
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-ReadinessDelay`"
          >
            {{ formatDelay(operation.workStartReadinessDelay) }}
          </YTableTd>

          <!-- Просрочка расчётного начала работ, ч -->
          <YTableTd
            v-number-colored.isPositive
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-CalculatedStartTimeDelay`"
          >
            {{ formatDelay(operation.calculatedStartTimeDelay) }}
          </YTableTd>

          <!-- Дата требуемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-RequiredTime`"
          >
            {{
              operation.requiredTime
                ? getLocalDateAndTime(operation.requiredTime, true)
                : '-'
            }}
          </YTableTd>

          <!-- Дата планируемой готовности на операцию -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :class="[
              getAlertDateClass(operation.plannedTime, operation.requiredTime),
              {
                color_red: !operation.mainTime
              }
            ]"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-PlanTime`"
          >
            {{
              operation.plannedTime
                ? getLocalDateAndTime(operation.plannedTime, true)
                : '-'
            }}

            <TableTimeAttentionIcon
              v-if="
                getAlertDateClass(operation.plannedTime, operation.requiredTime)
              "
              class="operation-by-pt-table__icon_time"
              position="bottom-right"
              :tooltip="
                getDateTooltip([
                  [
                    getAlertDateClass(
                      operation.plannedTime,
                      operation.requiredTime
                    ),
                    DateAlertMessage.latePlaned
                  ]
                ])
              "
            />

            <TableIsNotExistTimeIcon
              v-if="!operation.mainTime"
              class="operation-by-pt-table__icon operation-by-pt-table__icon_not-exist"
              position="bottom-right"
            />
          </YTableTd>

          <!-- Просрочка изготовления, ч -->
          <YTableTd
            v-number-colored.isPositive
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-ProductionDelay`"
          >
            {{ formatDelay(operation.productionDelay) }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalOneProductionTaskNew
          :id="state.productionTaskModal.id"
          :allow-task-split-from-operation="operationPath"
          :decomposition-only="state.productionTaskModal.decompositionOnly"
          :initial-split-entity-id="
            state.productionTaskModal.initialSplitEntityId
          "
          :initial-split-operation-position-id="
            state.productionTaskModal.operationPositionId
          "
          :open="state.productionTaskModal.isOpen"
          :operation-split-only="state.productionTaskModal.operationSplitOnly"
          @unmont-delete-last-position="closeProductionTaskModal"
          @unmount-close="closeProductionTaskModal"
          @unmount-updated="handleProductionTaskUpdated"
        />

        <ModalInformation
          :id="state.selectedId"
          :open="state.isShowEquipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalUserInfo
          :id="state.selectedId"
          :open="state.isShowUserModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import { TableTd } from '@pksep/yui';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import OperationPathStartTimeControl from './OperationPathStartTimeControl.vue';
import { getOperationPathWorkStartBorderClass } from '@/utils/work-start-calc-filter';
import './operation-path-work-start.css';
import ProductionTaskExecuterCell from '@/components/ProductionTask/ProductionTaskExecuterCell.vue';
import type { IOption } from '@/components/interface';
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IExecutiveTableItemAbstact,
  IOperationByPtTableEmit,
  IOperationByPtTableItem,
  IOperationByPtDisplayItem,
  IOperationByPtDisplayRow,
  IOperationByPtAssignment,
  IOperationByPtTableProps,
  IOperationTableByPtOperation,
  TOperationByPtSortField
} from '@/components/ProductionTask/interface';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import { getOperationStartAlert } from '@/utils/date/get-operation-date-alert';
import { DateAlertMessage } from '@/utils/enums';
import { getTimeFromMinute } from '@/utils/time';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed, onUnmounted, reactive } from 'vue';
import { useRouter } from 'vue-router';
import {
  EMPLOYEES_VIEW_PERMISSION,
  PRODUCTION_TASKS_VIEW_PERMISSION
} from '@/utils/permissions/permission-policies';

const router = useRouter();

const props = withDefaults(defineProps<IOperationByPtTableProps>(), {
  dataTestid: 'OperationByPTTable',
  isFetchError: false
});

const emit = defineEmits<IOperationByPtTableEmit>();

/** Применяет легенду ПП только к ячейке начала работ в этом режиме таблицы. */
const getCalculationBorder = (
  operation: IOperationTableByPtOperation
): string => {
  if (!props.operationPath) return '';

  return getOperationPathWorkStartBorderClass(
    operation.workStartCalcType,
    operation.isManualStartTime
  );
};

/**
 * Форматирует серверную просрочку из минут в часы для таблицы.
 *
 * @param delay Просрочка в рабочих минутах или отсутствие значения.
 * @returns Значение в часах либо прочерк.
 */
const formatDelay = (delay?: number | null): string => {
  // Отсутствующая серверная дата не должна выглядеть как нулевая просрочка.
  if (typeof delay !== 'number') return '-';

  // Повторяем формат основной таблицы производственного пути.
  return getTimeHoursFromMinutes(delay);
};

/**
 * Передает запрос повторной загрузки владельцу данных таблицы операций.
 */
const unmountRefresh = (): void => {
  // Модальное окно повторяет общий запрос обеих таблиц с текущими props.
  emit('unmount-refresh');
};

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById,
  resetParams
} = useEquipemntesFilter(undefined, { includeAllEquipment: true });

const {
  loadUsersForFilter,
  resetParams: resetParamsUsers,
  state: stateUsers,
  getUserById
} = useUsersFilter();

const state = reactive<{
  selectedId: number | null;
  selectedOperation: IOperationTableByPtOperation | null;
  isShowEquipmentModal: boolean;
  isShowUserModal: boolean;
  productionTaskModal: {
    id: number | null;
    initialSplitEntityId: number | null;
    decompositionOnly: boolean;
    operationSplitOnly: boolean;
    operationPositionId: number | null;
    isOpen: boolean;
  };
  sortDescOrdered: boolean | undefined;
  sortDescRequiredTime: boolean | undefined;
  sortFieldsOrder: TOperationByPtSortField[];
}>({
  selectedId: null,
  selectedOperation: null,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  productionTaskModal: {
    id: null,
    initialSplitEntityId: null,
    decompositionOnly: false,
    operationSplitOnly: false,
    operationPositionId: null,
    isOpen: false
  },
  sortDescOrdered: undefined,
  sortDescRequiredTime: undefined,
  sortFieldsOrder: []
});

/** Возвращает причину, по которой выбранное ПЗ нельзя разделить. */
const getSplitDisabledReason = (item: IOperationByPtTableItem): string => {
  if (item.operations.some(operation => operation.assignments?.length)) {
    return 'Позицию с разделённой операцией нельзя разделить на отдельное ПЗ';
  }

  if (item.transferableQuantity <= 0) {
    return 'Нет доступного количества для разделения';
  }

  return '';
};

/** Открывает карточку ПЗ, из которой можно удалить позицию под-ПЗ. */
const handleOpenProductionTask = (productionTaskId: number): void => {
  state.productionTaskModal.id = productionTaskId;
  state.productionTaskModal.initialSplitEntityId = null;
  state.productionTaskModal.decompositionOnly = false;
  state.productionTaskModal.operationSplitOnly = false;
  state.productionTaskModal.operationPositionId = null;
  state.productionTaskModal.isOpen = true;
};

/** Открывает штатный мастер разделения для смены оборудования через под-ПЗ. */
const handleOpenSplit = (
  item: IOperationByPtTableItem,
  operation: IOperationTableByPtOperation
): void => {
  if (!props.entityId || (!props.operationPath && getSplitDisabledReason(item)))
    return;

  state.productionTaskModal.id = item.id;
  state.productionTaskModal.initialSplitEntityId = props.entityId;
  state.productionTaskModal.decompositionOnly = !props.operationPath;
  state.productionTaskModal.operationSplitOnly = Boolean(props.operationPath);
  state.productionTaskModal.operationPositionId = props.operationPath
    ? operation.operationPosId
    : null;
  state.productionTaskModal.isOpen = true;
};

/** Закрывает карточку или самостоятельный мастер разделения ПЗ. */
const closeProductionTaskModal = (): void => {
  state.productionTaskModal.isOpen = false;
  state.productionTaskModal.id = null;
  state.productionTaskModal.initialSplitEntityId = null;
  state.productionTaskModal.decompositionOnly = false;
  state.productionTaskModal.operationSplitOnly = false;
  state.productionTaskModal.operationPositionId = null;
};

/** Перечитывает таблицу после создания, удаления или изменения под-ПЗ. */
const handleProductionTaskUpdated = (): void => {
  emit('unmount-refresh');
};

/**
 * Возвращает позиции ПЗ с учетом активной мультисортировки таблицы.
 *
 * @returns Отсортированные или исходные позиции ПЗ.
 */
const sortedItems = computed(() => {
  // Получаем активные сортировки один раз для текущего пересчета computed.
  const activeSortFields = state.sortFieldsOrder.filter(
    field => getSortDirection(field) !== undefined
  );

  // Если активных сортировок нет, оставляем исходный порядок данных.
  if (!activeSortFields.length) return props.items;

  // Копируем только верхний массив, потому что operations сортировать не нужно.
  const copyArr: IOperationByPtTableItem[] = [...props.items];

  // Сортируем только позиции ПЗ; массив operations внутри позиции не трогаем.
  return copyArr.sort((firstItem, secondItem) =>
    compareItemsByActiveSortFields(firstItem, secondItem, activeSortFields)
  );
});

/** Разворачивает назначения в строки, сохраняя группировку операций и ПЗ. */
const displayItems = computed<IOperationByPtDisplayItem[]>(() =>
  sortedItems.value.map(pt => ({
    ...pt,
    // Порядок операций сохраняется; исполнители следуют приоритету назначения.
    rows: pt.operations.flatMap(operation => {
      const assignments = [...(operation.assignments || [])].sort(
        (left, right) => left.priority - right.priority || left.id - right.id
      );

      return assignments.length
        ? assignments.map((assignment, index) =>
            getAssignmentRow(operation, assignment, index, assignments.length)
          )
        : [
            {
              ...operation,
              rowKey: `operation-${operation.operationPosId}`,
              operationRowspan: 1,
              isFirstOperationRow: true
            }
          ];
    })
  }))
);

/** Подставляет данные конкретной доли вместо общих дат и количества операции. */
const getAssignmentRow = (
  operation: IOperationTableByPtOperation,
  assignment: IOperationByPtAssignment,
  index: number,
  rowspan: number
): IOperationByPtDisplayRow => {
  const isEquipment = operation.executerType === ExecutiveTypeEnum.equipment;
  const resourceId = isEquipment ? assignment.equipmentId : assignment.userId;

  // Отсутствующую дату доли не заменяем общей датой родительской операции.
  return {
    ...operation,
    assignment,
    isManualStartTime: assignment.isManualStartTime,
    isRelevant: assignment.isRelevant,
    userId: assignment.userId,
    userLogin: assignment.userLogin,
    equipmentId: assignment.equipmentId,
    equipmentName: assignment.equipmentName,
    rowKey: `assignment-${assignment.id}`,
    operationRowspan: rowspan,
    isFirstOperationRow: index === 0,
    executerEntity: resourceId
      ? {
          id: resourceId,
          label: isEquipment
            ? assignment.equipmentName || `Оборудование №${resourceId}`
            : assignment.userLogin || `Исполнитель №${resourceId}`
        }
      : null,
    complited: assignment.countCreated,
    startTime: assignment.startTime?.toString() || '',
    calculateStartTime: assignment.calculateStartTime?.toString() || null,
    plannedTime: assignment.calculateNeedsTime?.toString() || null,
    workStartReadinessDelay: assignment.workStartReadinessDelay,
    startTimeDelay: assignment.startTimeDelay,
    calculatedStartTimeDelay: assignment.calculatedStartTimeDelay,
    productionDelay: assignment.productionDelay
  };
};

/**
 * Возвращает направление сортировки для поля таблицы.
 *
 * @param field - Поле сортировки ПЗ.
 * @returns Направление сортировки или undefined, если сортировка выключена.
 */
const getSortDirection = (
  field: TOperationByPtSortField
): boolean | undefined => {
  // Для количества по ПЗ используем отдельное состояние заголовка.
  if (field === 'orderedByPt') return state.sortDescOrdered;

  // Для требуемой даты используем состояние заголовка requiredTime.
  return state.sortDescRequiredTime;
};

/**
 * Обрабатывает изменение сортировки и сохраняет хронологический приоритет полей.
 *
 * @param field - Поле сортировки, по которому кликнул пользователь.
 */
const handleChangeSort = (field: TOperationByPtSortField): void => {
  // Проверяем текущее направление после обновления v-model в TableThSort.
  const sortDirection = getSortDirection(field);

  if (sortDirection === undefined) {
    // При сбросе удаляем поле из приоритетов, не затрагивая другие сортировки.
    state.sortFieldsOrder = state.sortFieldsOrder.filter(
      sortField => sortField !== field
    );

    return;
  }

  if (!state.sortFieldsOrder.includes(field)) {
    // Новую активную сортировку добавляем в конец по времени включения.
    state.sortFieldsOrder.push(field);
  }
};

/**
 * Сравнивает две позиции ПЗ по активным сортировкам.
 *
 * @param firstItem - Первая позиция ПЗ.
 * @param secondItem - Вторая позиция ПЗ.
 * @returns Число для Array.sort.
 */
const compareItemsByActiveSortFields = (
  firstItem: IOperationByPtTableItem,
  secondItem: IOperationByPtTableItem,
  activeSortFields: TOperationByPtSortField[]
): number => {
  // Перебираем сортировки в порядке текущего приоритета.
  for (const field of activeSortFields) {
    // Получаем направление для текущего активного поля.
    const sortDirection = getSortDirection(field);

    if (sortDirection === undefined) {
      // Защищаемся от сброшенного поля в списке приоритетов.
      continue;
    }

    // Сравниваем значения текущего поля у двух ПЗ.
    const compareResult = compareNullableValues(
      getItemSortValue(firstItem, field),
      getItemSortValue(secondItem, field),
      sortDirection
    );

    if (compareResult !== 0) {
      // Первый ненулевой результат определяет порядок строк.
      return compareResult;
    }

    if (field === 'requiredTime') {
      // Равные даты сохраняют глобальную очередь ПЗ в обоих направлениях.
      const priorityDifference =
        (firstItem.globalOrderIndex ?? Number.MAX_SAFE_INTEGER) -
        (secondItem.globalOrderIndex ?? Number.MAX_SAFE_INTEGER);
      if (priorityDifference) return priorityDifference;
    }
  }

  // Если все активные поля равны, сохраняем исходный относительный порядок.
  return 0;
};

/**
 * Возвращает значение позиции ПЗ для выбранной сортировки.
 *
 * @param item - Позиция ПЗ.
 * @param field - Поле сортировки.
 * @returns Значение для сравнения.
 */
const getItemSortValue = (
  item: IOperationByPtTableItem,
  field: TOperationByPtSortField
): number | string | undefined => {
  if (field === 'orderedByPt') {
    // Для количества по ПЗ возвращаем числовое значение строки.
    return item.orderedByPt;
  }

  // Для requiredTime берем только первую операцию, не меняя порядок operations.
  return item.operations[0]?.requiredTime;
};

/**
 * Сравнивает два значения с учетом пустых значений и направления сортировки.
 *
 * @param firstValue - Первое значение.
 * @param secondValue - Второе значение.
 * @param sortDesc - Направление сортировки.
 * @returns Число для Array.sort.
 */
const compareNullableValues = (
  firstValue: number | string | undefined | null,
  secondValue: number | string | undefined | null,
  sortDesc: boolean
): number => {
  // Проверяем наличие значений до преобразования в timestamp.
  const isFirstValueExist = firstValue !== undefined && firstValue !== null;
  const isSecondValueExist = secondValue !== undefined && secondValue !== null;

  if (isFirstValueExist && isSecondValueExist) {
    // Числа сравниваем как числа, строки с датами - как timestamp.
    const firstComparableValue =
      typeof firstValue === 'number'
        ? firstValue
        : new Date(firstValue).getTime();

    // Числа сравниваем как числа, строки с датами - как timestamp.
    const secondComparableValue =
      typeof secondValue === 'number'
        ? secondValue
        : new Date(secondValue).getTime();

    // При true сортируем по убыванию, при false - по возрастанию.
    return sortDesc
      ? secondComparableValue - firstComparableValue
      : firstComparableValue - secondComparableValue;
  }

  if (isSecondValueExist && !isFirstValueExist) {
    // Для убывания пустые значения уходят вниз, для возрастания - вверх.
    return sortDesc ? 1 : -1;
  }

  if (!isSecondValueExist && isFirstValueExist) {
    // Для убывания заполненные значения идут выше, для возрастания - ниже.
    return sortDesc ? -1 : 1;
  }

  // Два пустых значения считаем равными.
  return 0;
};

const unmountCloseModal = (): void => {
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.selectedId = null;
};

/**
 * Открывает страницу производственных заданий по выбранной операции.
 *
 * @param item - Операция из технологического процесса ПЗ.
 */
const handleClickOnName = (item: IOperationTableByPtOperation): void => {
  // Без типа операции маршрут не сможет загрузить список ПЗ.
  if (!item.typeOperationId) {
    showMessage('', 'Не возможно перейти к ПЗ по операции', 'w');
    return;
  }

  // Для металлообработки используется отдельное представление ПЗ по операции.
  if (item.type === StockOrderType.metall) {
    const route = router.resolve({
      name: 'task-by-toperation-metalloworking',
      query: {
        tOperationId: item.typeOperationId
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
      tOperationId: item.typeOperationId
    }
  });

  // Сохраняем привычное открытие связанной страницы в новой вкладке.
  openInNewTab(route.fullPath);
};

/** Возвращает ресурс именно текущей доли для независимого столбца. */
const getOperationResource = (
  operation: IOperationTableByPtOperation,
  resourceType: ExecutiveTypeEnum
): IExecutiveTableItemAbstact | null => {
  const isEquipment = resourceType === ExecutiveTypeEnum.equipment;
  const id = isEquipment ? operation.equipmentId : operation.userId;

  if (!id) return null;

  return {
    id,
    label: isEquipment
      ? operation.equipmentName || `Оборудование №${id}`
      : operation.userLogin || `Исполнитель №${id}`
  };
};

/** Открывает ПЗ по ресурсу из выбранного столбца. */
const handleClickOnExecuter = (
  position: IOperationTableByPtOperation,
  resourceType: ExecutiveTypeEnum
): void => {
  const resource = getOperationResource(position, resourceType);

  if (!resource) return;

  const isEquipment = resourceType === ExecutiveTypeEnum.equipment;
  const route = router.resolve({
    name: isEquipment ? 'task-by-equipment' : 'task-by-user',
    params: {
      taskId: 'null',
      [isEquipment ? 'equipmentId' : 'userId']: resource.id
    }
  });

  openInNewTab(route.fullPath);
};

/** Сохраняет оборудование конкретной доли операции. */
const handleChangeExecuter = (
  operationPosId: number,
  executerId: string,
  assignmentId?: number
): void => {
  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit(
    'unmount-change-executer',
    operationPosId,
    +executerId,
    executer.name,
    assignmentId,
    ExecutiveTypeEnum.equipment
  );
};

/** Сохраняет пользователя конкретной доли операции. */
const handleChangeUser = (
  operationPosId: number,
  userId: string,
  assignmentId?: number
): void => {
  const user = getUserById(userId);

  if (!user) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }
  emit(
    'unmount-change-executer',
    operationPosId,
    +userId,
    user.login,
    assignmentId,
    ExecutiveTypeEnum.user
  );
};

const handleLoadOptionsEquipment = (typeOperationId: number): void => {
  if (
    !stateEquipment.optionsByTypeOperationId?.[typeOperationId] ||
    stateEquipment.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadEquipmentForFilter(typeOperationId);
  }
};

const handleLoadOptionsUsers = (typeOperationId: number): void => {
  if (
    !stateUsers.optionsByTypeOperationId?.[typeOperationId] ||
    stateUsers.optionsByTypeOperationId?.[typeOperationId]?.length === 0
  ) {
    loadUsersForFilter(typeOperationId);
  }
};

/**
 * Проверяет, нужно ли заблокировать оборудование для строки операции.
 *
 * @param pt - Позиция производственного задания с операциями.
 * @param operation - Текущая операция строки.
 * @param equipmentId - Id оборудования из option.
 * @returns true, если оборудование уже выбрано в другой операции этой позиции.
 */
const isEquipmentOptionDisabled = (
  pt: IOperationByPtTableItem,
  operation: IOperationByPtDisplayRow,
  equipmentId: number
): boolean => {
  // Для не metall-режима правило блокировки оборудования не применяется.
  if (props.type !== StockOrderType.metall) return false;

  // Текущее оборудование этой операции должно оставаться доступным в списке.
  if (operation.equipmentId === equipmentId) return false;

  // Блокируем станок, если он уже выбран в другой операции этой же позиции.
  return pt.operations.some(item =>
    item.assignments?.length
      ? item.assignments.some(
          assignment =>
            assignment.id !== operation.assignment?.id &&
            assignment.equipmentId === equipmentId
        )
      : item.operationPosId !== operation.operationPosId &&
        item.equipmentId === equipmentId
  );
};

/** Блокирует повторного сотрудника только среди долей одной сборочной операции. */
const getUserFilterOptions = (
  pt: IOperationByPtTableItem,
  operation: IOperationByPtDisplayRow
): IOption<string>[] => {
  const options =
    stateUsers.optionsByTypeOperationId[operation.typeOperationId] || [];

  return options.map(option => ({
    ...option,
    disabled:
      option.disabled ||
      (props.type === StockOrderType.ass &&
        pt.operations.some(
          item =>
            item.operationPosId === operation.operationPosId &&
            item.assignments?.some(
              assignment =>
                assignment.id !== operation.assignment?.id &&
                assignment.userId === +option.key
            )
        ))
  }));
};

/** Объясняет сохранённый запрет повторного сотрудника в разделённой сборочной операции. */
const handleDisabledUserOptionClick = (): void => {
  showMessage(
    '',
    'Этот исполнитель уже назначен на другую часть операции',
    'w'
  );
};

/**
 * Возвращает список оборудования с disabled-статусом для строки операции.
 *
 * @param pt - Позиция производственного задания с операциями.
 * @param operation - Текущая операция строки.
 * @returns Options оборудования с учетом занятости внутри позиции.
 */
const getEquipmentFilterOptions = (
  pt: IOperationByPtTableItem,
  operation: IOperationByPtDisplayRow
): IOption<string>[] => {
  // Берем options по типу текущей операции.
  const equipmentOptions =
    stateEquipment.optionsByTypeOperationId[operation.typeOperationId] || [];

  // Создаем новый массив, чтобы disabled пересчитывался отдельно для строки.
  return equipmentOptions.map(option => ({
    ...option,
    // Сохраняем внешний disabled и добавляем запрет по занятости оборудования.
    disabled:
      option.disabled || isEquipmentOptionDisabled(pt, operation, +option.key)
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

onUnmounted(() => {
  resetParams();
  resetParamsUsers();
});
</script>

<style scoped>
th.operation-by-pt-table__th {
  height: 66px;
  hyphens: auto;
  overflow-wrap: anywhere;
}

.operation-by-pt-table .operation-by-pt-table__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.operation-by-pt-table__th_number {
  width: 110px;
}

.operation-by-pt-table__th_name {
  width: 220px;
}

.operation-by-pt-table__th_complited {
  width: 80px;
}

.operation-by-pt-table__th_time-per-item {
  width: 80px;
}
.operation-by-pt-table__th_start-time,
.operation-by-pt-table__th_calculated-start-time {
  width: 90px;
}

.operation-by-pt-table__th_delay {
  width: 100px;
}
.operation-by-pt-table__th_ordered-by-pt {
  width: 100px;
}

.operation-by-pt-table__th_executer {
  width: 201px;
}

.operation-by-pt-table__th_required-time {
  width: 100px;
}

.operation-by-pt-table__th_plan-time {
  width: 90px;
}

.operation-by-pt-table__row_active {
  background-color: var(--table-surface-hover);
}

.operation-by-pt-table__row_operation .operation-by-pt-table__td {
  border-left: 0.5px solid var(--border-table);
}

.operation-by-pt-table__td {
  position: relative;
  height: 40px;
  box-sizing: border-box;
}

.operation-by-pt-table__task-button {
  padding: 0;
  border: 0;
  color: var(--text-link);
  font: inherit;
  background: transparent;
  cursor: pointer;
}

.operation-by-pt-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  width: 100%;
  padding-right: 24px;
  gap: 5px;
}

.operation-by-pt-table__executer-empty {
  display: flex;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  padding-right: 24px;
}

.operation-by-pt-table__icon_not-exist {
  color: var(--text-primary);
  position: absolute;
  right: 5px;
  bottom: 2px;
}

.operation-by-pt-table__icon_time {
  position: absolute;
  left: 5px;
  bottom: 2px;
}
.operation-by-pt-table__td:has(.operation-path-start-time) {
  position: relative;
  min-width: 100px;
  padding: 28px 8px 32px;
}
</style>
