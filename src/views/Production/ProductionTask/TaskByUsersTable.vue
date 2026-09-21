<template>
  <YTable
    class="task-by-users-table"
    data-testid="TaskByUsersTable-Table"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefresh"
  >
    <template #colspan>
      <template v-if="props.showOperations">
        <col style="width: 28px" />
        <col style="width: 102px" />
        <col style="width: 200px" />
        <col style="width: 142px" />
        <col style="width: 78px" />
        <col style="width: 68px" />
      </template>

      <template v-else>
        <col style="width: 28px" />
        <col style="width: 190px" />
        <col style="width: 225px" />
        <col style="width: 180px" />
        <col style="width: 149px" />
      </template>
    </template>
    <template #head>
      <YHeadTableRow data-testid="TaskByUsersTable-Headr-TableRow">
        <YTableTh
          data-testid="TaskByUsersTable-TableHeader-Popover"
          data-tour-id="ProductionTask-Executors-thPopover"
        />

        <YTableTh
          data-testid="TaskByUsersTable-TableHeader-TableNumber"
          data-tour-id="ProductionTask-Executors-thTabel"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('users.tabel')
          }"
        >
          Табельный номер
        </YTableTh>

        <YTableTh
          data-testid="TaskByUsersTable-TableHeader-UserName"
          data-tour-id="ProductionTask-Executors-thName"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('users.name')
          }"
        >
          ФИО
        </YTableTh>

        <YTableTh
          v-if="props.showOperations"
          data-testid="TaskByUsersTable-TableHeader-Operations"
          data-tour-id="ModalProductionTask-Executors-thOperations"
        >
          Операции
        </YTableTh>

        <YTableTh
          data-testid="TaskByUsersTable-TableHeader-PositionLength"
          data-tour-id="ProductionTask-Executors-thCount"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('users.positions')
          }"
        >
          Кол-во позиций
        </YTableTh>

        <YTableTh
          data-testid="TaskByUsersTable-TableHeader-RequiredTime"
          data-tour-id="ProductionTask-Executors-thTime"
          :class="{
            'selected-th': props.selectedExcelColumns?.has('users.time')
          }"
        >
          Необходимое время на ПЗ ч/мин
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow v-for="l in 10" :key="l" class="task-by-users-table__row">
          <YTableTd
            v-for="i in props.showOperations ? 6 : 5"
            :key="i"
            class="task-by-users-table__td"
          >
            <YSkeleton class="task-by-users-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <YTableRow
          v-for="(user, inx) of props.userPositions"
          :key="inx"
          :data-testid="`TaskByUsersTable-Row${user.id}`"
        >
          <YTableTd
            data-testid="TaskByUsersTable-Popover"
            @click.stop="toggleShipmentPopover(user.id, $event)"
          >
            <div class="center_block">
              <YPopover
                tooltip="Смотреть пз"
                :data-testid="`${props.dataTestid}-TableRow${user.id}-Popover-wrapper-Popover`"
                :is-show="stateShipmentPopover.popoverOpen[user.id]"
                :options="[
                  {
                    value: 'Смотреть ПЗ',
                    function: () => {
                      handleOpenTask(props.productionTaskId, user.id);
                    }
                  }
                ]"
                @click.stop="toggleShipmentPopover(user.id, $event)"
                @close="closeShipmentPopover(user.id)"
              />
            </div>
          </YTableTd>

          <YTableTd data-testid="TaskByUsersTable-TableNumber">
            {{ user.tabel }}
          </YTableTd>

          <YTableTd
            data-testid="TaskByUsersTable-UserName"
            :class="{ center: !props.showOperations }"
          >
            <button
              v-if="props.showOperations"
              class="task-by-users-table__link link"
              type="button"
              @click="handleOpenTask(props.productionTaskId, user.id)"
            >
              {{ user.login }}
            </button>

            <template v-else>{{ user.login }}</template>
          </YTableTd>

          <YTableTd
            v-if="props.showOperations"
            class="task-by-users-table__operations"
            data-testid="TaskByUsersTable-Operations"
          >
            <button
              v-for="operation of user.operations || []"
              :key="operation.id"
              class="task-by-users-table__link link"
              type="button"
              @click="handleOpenOperation(operation.id)"
            >
              {{ operation.name }}
            </button>

            <span v-if="!user.operations?.length">-</span>
          </YTableTd>

          <YTableTd
            class="center"
            data-testid="TaskByUsersTable-PositionLength"
          >
            {{ user.positionLength }}
          </YTableTd>

          <YTableTd class="center" data-testid="TaskByUsersTable-RequiredTime">
            {{ getTimeFromMinute(user.requiredTime) }}
          </YTableTd>
        </YTableRow>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import usePopover from '@/extensions/popover/use-popover';
import { openInNewTab, StockOrderType } from '@pksep/zod-shared';
import { getTimeFromMinute } from '@/utils/time';
import { useRouter } from 'vue-router';
import {
  ITaskByUsersTableEmits,
  ITaskByUsersTableProps
} from './interfaces/task-by-users-table';

const {
  closePopover: closeShipmentPopover,
  state: stateShipmentPopover,
  togglePopover: toggleShipmentPopover
} = usePopover();

const router = useRouter();

const props = withDefaults(defineProps<ITaskByUsersTableProps>(), {
  isErrorFetch: false,
  isLoading: false,
  isPaginating: false,
  showOperations: false
});

const emits = defineEmits<ITaskByUsersTableEmits>();

/**
 * Передает запрос повторной загрузки владельцу данных таблицы исполнителей.
 */
const unmountRefresh = (): void => {
  // Каждый экземпляр таблицы использует собственный флаг и обработчик родителя.
  emits('unmount-refresh');
};

const handleOpenTask = (
  taskId: number | string = 'null',
  userId: number | string = 'null'
): void => {
  taskId = String(taskId);
  userId = String(userId);

  const route = router.resolve({
    name: 'task-by-user',
    params: {
      taskId,
      userId
    }
  });
  openInNewTab(route.fullPath);
};

/**
 * Открывает ПЗ по выбранному типу операции в новой вкладке.
 * @param operationId Идентификатор типа операции из технологического процесса.
 */
const handleOpenOperation = (operationId: number): void => {
  if (!props.productionOperationType) return;

  const route = router.resolve({
    name:
      props.productionOperationType === StockOrderType.metall
        ? 'task-by-toperation-metalloworking'
        : 'production-task-by-toperation',
    query: {
      productionTaskIds: props.productionTaskId,
      tOperationId: operationId,
      productionOperationType: props.productionOperationType
    }
  });

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
:deep(th.selected-th) {
  background-color: var(--table-surface-accent);
}

.table-th {
  height: 66px;
  padding-inline: 20px !important;
}

.task-by-users-table__skeleton {
  min-height: 1lh;
}

.task-by-users-table td {
  height: 40px;
}

.task-by-users-table__operations {
  text-align: left;
}

.task-by-users-table__link {
  display: block;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
}

.task-by-users-table__link + .task-by-users-table__link {
  margin-top: 4px;
}
</style>
