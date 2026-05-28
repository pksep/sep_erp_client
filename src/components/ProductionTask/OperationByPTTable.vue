<template>
  <YTable class="operation-by-pt-table" :data-testid>
    <template #head>
      <YHeadTableRow
        class="operation-by-pt-table__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          № ПЗ
        </YTableTh>

        <TableThSort
          v-model="state.sortDescOrdered"
          class="operation-by-pt-table__th operation-by-pt-table__th_ordered-by-pt"
          :data-testid="`${dataTestid}-HeadRow-ThOrderedByPT`"
        >
          Заказано по ПЗ
        </TableThSort>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_executer"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          {{ labelExecutiveType }}
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_time-per-item"
          :data-testid="`${dataTestid}-HeadRow-ThTimePerItem`"
        >
          Время выполнения 1 шт ч/мин
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_complited"
          :data-testid="`${dataTestid}-HeadRow-ThComplited`"
        >
          Сделано по ПЗ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_calculated-start-time"
          :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTime`"
        >
          Расчетное начало работ
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_start-time"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ по операции
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_required-time"
          :data-testid="`${dataTestid}-HeadRow-ThRequiredTime`"
        >
          Дата требуемой готовности на операцию
        </YTableTh>

        <YTableTh
          class="operation-by-pt-table__th operation-by-pt-table__th_plan-time"
          :data-testid="`${dataTestid}-HeadRow-ThPlanTime`"
        >
          Дата планируемой готовности на операцию
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="pt in sortedItems" :key="pt.id">
        <YTableRow
          class="operation-by-pt-table__row"
          :data-testid="`${dataTestid}-Row-${pt.id}`"
        >
          <!-- № ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-Row-${pt.id}-Number`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.number }}
          </YTableTd>

          <!-- Заказано по ПЗ -->
          <YTableTd
            class="operation-by-pt-table__td center"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Complited`"
            :rowspan="pt.operations.length + 1"
          >
            {{ pt.orderedByPt }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="operation in pt.operations"
          :key="operation.id"
          class="operation-by-pt-table__row operation-by-pt-table__row_operation"
          :data-testid="`${dataTestid}-RowOperation-${pt.id}`"
        >
          <!-- Наименование операции -->
          <YTableTd
            class="operation-by-pt-table__td link"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Name`"
            @click="handleClickOnName(operation, null)"
          >
            {{ operation.name }}
          </YTableTd>

          <!-- Оборудование / исполнитель -->
          <YTableTd
            class="operation-by-pt-table__td"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution`"
          >
            <YBaseFilter
              v-if="operation.executerType === ExecutiveTypeEnum.equipment"
              class="operation-by-pt-table__equipment-filter"
              is-search
              is-use-anchor
              :data-tesid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter`"
              :options="getEquipmentFilterOptions(pt, operation)"
              @change="
                (id: string) =>
                  handleChangeExecuter(operation.operationPosId, id)
              "
              @disabled-click="handleDisabledEquipmentOptionClick"
              @unmount-open.once="
                handleLoadOptionsEquipment(operation.typeOperationId)
              "
              @unmount-pagination="paginate(operation.typeOperationId)"
            >
              <template #body="slotBodyProps">
                <div
                  v-if="operation.executerEntity"
                  class="operation-by-pt-table__executer-wrapper"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Wrapper`"
                >
                  <div
                    class="operation-by-pt-table__executer link"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Executer`"
                    @click="handleClickOnExecuter(operation)"
                  >
                    {{ operation?.executerEntity?.label }}
                  </div>

                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Reset`"
                    @click="
                      () => {
                        handleResetExecuter(operation.operationPosId);
                        slotBodyProps.closeOpenList();
                      }
                    "
                  >
                    <YIcon
                      class="operation-by-pt-table__executer-icon"
                      height="16"
                      name="reset"
                      width="16"
                      :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Reset-Icon`"
                    />
                  </YButton>
                </div>

                <div
                  v-else
                  class="operation-by-pt-table__executer-empty"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Empty`"
                >
                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Empty-Button`"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>

            <YBaseFilter
              v-else
              class="operation-by-pt-table__equipment-filter"
              is-search
              is-use-anchor
              :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter`"
              :options="
                stateUsers.optionsByTypeOperationId[
                  operation.typeOperationId
                ] || []
              "
              @change="
                (id: string) => handleChangeUser(operation.operationPosId, id)
              "
              @unmount-open.once="
                handleLoadOptionsUsers(operation.typeOperationId)
              "
            >
              <template #body="slotBodyProps">
                <div
                  v-if="operation.executerEntity"
                  class="operation-by-pt-table__executer-wrapper"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Wrapper`"
                >
                  <div
                    class="operation-by-pt-table__executer link"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Executer`"
                    @click="handleClickOnExecuter(operation)"
                  >
                    {{ operation?.executerEntity?.label }}
                  </div>

                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Reset`"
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
                      :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Reset-Icon`"
                    />
                  </YButton>
                </div>

                <div
                  v-else
                  class="operation-by-pt-table__executer-empty"
                  :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Empty`"
                >
                  <YButton
                    class="operation-by-pt-table__executer-button"
                    size="little"
                    type="secondary"
                    :data-testid="`${dataTestid}-RowOperation-${pt.id}-Execution-Filter-Empty-Button`"
                    @click="slotBodyProps.closeOpenList"
                  >
                    Выбрать
                  </YButton>
                </div>
              </template>
            </YBaseFilter>
          </YTableTd>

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
              getStartTimeClass(
                operation.startTime,
                operation.firstPlanReadyDate
              )
            ]"
            :data-testid="`${dataTestid}-RowOperation-${pt.id}-StartTime`"
          >
            {{
              operation.startTime
                ? getLocalDateAndTime(operation.startTime, true)
                : '-'
            }}

            <TableTimeAttentionIcon
              v-if="
                getStartTimeClass(
                  operation.startTime,
                  operation.firstPlanReadyDate
                )
              "
              class="operation-by-pt-table__icon_time"
              :tooltip="
                getDateTooltip([
                  [
                    getCheckOverlayStartTime(
                      operation.startTime,
                      operation.firstPlanReadyDate
                    ),
                    DateAlertMessage.earlyStartTimeOperation
                  ],
                  [
                    getCheckLateStartTime(operation.startTime),
                    DateAlertMessage.earlyStartTime
                  ]
                ])
              "
            />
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
        </YTableRow>
      </template>

      <Teleport to="body">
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
import ModalInformation from '@/components/Equipment/ModalInformation.vue';
import { ExecutiveTypeEnum } from '@/components/ProductionTask/enums';
import {
  IOperationByPtTableEmit,
  IOperationByPtTableItem,
  IOperationByPtTableProps,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import ModalUserInfo from '@/components/Users/ModalUserInfo.vue';
import useEquipemntesFilter from '@/extensions/equipments/use-equipments-filter';
import useUsersFilter from '@/extensions/users/use-users-filter';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableThSort from '@/UI/Table/TableThSort.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { showMessage } from '@/utils';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import getDateTooltip from '@/utils/date/get-date-tooltip';
import getStartTimeClass, {
  getCheckLateStartTime,
  getCheckOverlayStartTime
} from '@/utils/date/get-start-time-class';
import { DateAlertMessage } from '@/utils/enums';
import { getTimeFromMinute } from '@/utils/time';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { computed, onUnmounted, reactive } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';

const router = useRouter();

const props = withDefaults(defineProps<IOperationByPtTableProps>(), {
  dataTestid: 'OperationByPTTable'
});

const emit = defineEmits<IOperationByPtTableEmit>();

const {
  loadEquipmentForFilter,
  paginate,
  state: stateEquipment,
  getEquipmentById,
  resetParams
} = useEquipemntesFilter();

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
  sortDescOrdered: boolean | undefined;
}>({
  selectedId: null,
  selectedOperation: null,
  isShowEquipmentModal: false,
  isShowUserModal: false,
  sortDescOrdered: undefined
});

const labelExecutiveType = computed<string>(() => {
  switch (props.type) {
    case StockOrderType.ass:
      return 'Исполнитель';
    case StockOrderType.metall:
      return 'Оборудование';
    default:
      return '';
  }
});

const sortedItems = computed(() => {
  const copyArr: IOperationByPtTableItem[] = JSON.parse(
    JSON.stringify(props.items)
  );

  switch (state.sortDescOrdered) {
    case true: {
      return copyArr.sort((a, b) => {
        if (b.orderedByPt && a.orderedByPt) {
          return (
            new Date(b.orderedByPt).getTime() -
            new Date(a.orderedByPt).getTime()
          );
        }

        if (b.orderedByPt && !a.orderedByPt) {
          return 1;
        }

        if (!b.orderedByPt && a.orderedByPt) {
          return -1;
        }

        return 0;
      });
    }

    case false: {
      return copyArr.sort((a, b) => {
        if (b.orderedByPt && a.orderedByPt) {
          return (
            new Date(a.orderedByPt).getTime() -
            new Date(b.orderedByPt).getTime()
          );
        }

        if (b.orderedByPt && !a.orderedByPt) {
          return -1;
        }

        if (!b.orderedByPt && a.orderedByPt) {
          return 1;
        }

        return 0;
      });
    }

    default:
      return props.items;
  }
});

const unmountCloseModal = (): void => {
  state.isShowEquipmentModal = false;
  state.isShowUserModal = false;
  state.selectedId = null;
};

const handleClickOnName = (
  item: IOperationTableByPtOperation,
  taskId?: number | null
): void => {
  let route: RouteLocationResolved;
  if (item.type === StockOrderType.metall) {
    if (!item.equipmentId) {
      showMessage(
        '',
        'Не возможно перейти к пз по оборудованию. Нет оборудования',
        'w'
      );

      return;
    }
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: taskId ? taskId : 'null',
        equipmentId: item.equipmentId
      }
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: taskId ? taskId : 'null',
        userId: item.userId
      }
    });
  }

  openInNewTab(route.fullPath);
};

const handleChangeExecuter = (
  operationPosId: number,
  executerId: string
): void => {
  const executer = getEquipmentById(executerId);

  if (!executer) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }

  emit('unmount-change-executer', operationPosId, +executerId, executer.name);
};

const handleChangeUser = (operationPosId: number, userId: string): void => {
  const user = getUserById(userId);

  if (!user) {
    showMessage('', 'Не возможно найти исполнителя', 'e');
    return;
  }
  emit('unmount-change-executer', operationPosId, +userId, user.login);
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
  operation: IOperationTableByPtOperation,
  equipmentId: number
): boolean => {
  // Для не metall-режима правило блокировки оборудования не применяется.
  if (props.type !== StockOrderType.metall) return false;

  // Текущее оборудование этой операции должно оставаться доступным в списке.
  if (operation.equipmentId === equipmentId) return false;

  // Блокируем станок, если он уже выбран в другой операции этой же позиции.
  return pt.operations.some(
    item =>
      item.operationPosId !== operation.operationPosId &&
      item.equipmentId === equipmentId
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
  operation: IOperationTableByPtOperation
) => {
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

/**
 * Обрабатывает клик по исполнителю
 *
 * Открывает модально окно исполнителя (пользователя / оборудования)
 * @param position
 */
const handleClickOnExecuter = (
  position: IOperationTableByPtOperation
): void => {
  if (!position.executerEntity) return;

  state.selectedId = position.executerEntity.id;

  if (position.executerType === ExecutiveTypeEnum.user) {
    state.isShowUserModal = true;
  }

  if (position.executerType === ExecutiveTypeEnum.equipment) {
    state.isShowEquipmentModal = true;
  }
};

/**
 * Обрабатывает особый клик на кнопку "Сбросить"
 *
 * Отправляет событие родителю на сброс исполнителя
 * @param idTask
 */
const handleResetExecuter = (operationPosId: number): void => {
  emit('unmount-reset-executer', operationPosId);
};

onUnmounted(() => {
  resetParams();
  resetParamsUsers();
});
</script>

<style scoped>
.operation-by-pt-table {
}
.operation-by-pt-table__head-row {
}

th.operation-by-pt-table__th {
  line-height: 100%;
  height: 66px;
  --th-horizontal-padding: 5px;
}

.operation-by-pt-table__th_number {
  width: 130px;
}

.operation-by-pt-table__th_name {
  width: 240px;
}

.operation-by-pt-table__th_complited {
  width: 80px;
}

.operation-by-pt-table__th_time-per-item,
.operation-by-pt-table__th_calculated-start-time,
.operation-by-pt-table__th_start-time,
.operation-by-pt-table__th_ordered-by-pt {
  width: 105px;
}

.operation-by-pt-table__th_executer {
  width: 130px;
}

.operation-by-pt-table__th_required-time {
  width: 130px;
}

.operation-by-pt-table__th_plan-time {
  width: 150px;
}

.operation-by-pt-table__row {
}

.operation-by-pt-table__row_active {
  background-color: var(--background-primary-color);
}

.operation-by-pt-table__row:first-child
  + .operation-by-pt-table__row_operation
  .operation-by-pt-table__td {
  border-top: 0.5px solid transparent;
}

.operation-by-pt-table__row_operation .operation-by-pt-table__td {
  border-left: 0.5px solid var(--border-color);
}

.operation-by-pt-table__td {
  position: relative;
}

.operation-by-pt-table__executer-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 5px;
}

.operation-by-pt-table__executer {
}

.operation-by-pt-table__executer-button {
}

.operation-by-pt-table__executer-icon {
}

.operation-by-pt-table__executer-empty {
  display: flex;
  justify-content: center;
}

.operation-by-pt-table__icon_not-exist {
  color: var(--text-color);
  position: absolute;
  right: 8px;
  bottom: 8px;
}

.operation-by-pt-table__icon_time {
  position: absolute;
  left: 8px;
  bottom: 8px;
}
</style>
