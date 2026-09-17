<template>
  <YTable
    class="table-pt-by-entity"
    :data-testid
    :is-error="props.isErrorFetch"
    @error-handler="emit('unmount-refresh')"
  >
    <template #head>
      <YHeadTableRow
        class="table-pt-by-entity__head-row"
        :data-testid="`${dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_number"
          :data-testid="`${dataTestid}-HeadRow-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_pt-number"
          :data-testid="`${dataTestid}-HeadRow-ThPTNumber`"
        >
          Номер ПЗ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_calculated-start-time"
          :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTime`"
        >
          Расчетное начало работ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_start-time"
          :data-testid="`${dataTestid}-HeadRow-ThStartTime`"
        >
          Начало работ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_start-time-delay"
          :data-testid="`${dataTestid}-HeadRow-ThStartTimeDelay`"
        >
          <YTooltip
            class="table-pt-by-entity__tooltip"
            hint="Просрочка начала работ, ч"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThStartTimeDelay-Tooltip`"
          >
            Просрочка начала работ, ч
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_calculated-start-time-delay"
          :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTimeDelay`"
        >
          <YTooltip
            class="table-pt-by-entity__tooltip"
            hint="Просрочка расчётного начала работ, ч"
            position="top-right"
            :data-testid="`${dataTestid}-HeadRow-ThCalculatedStartTimeDelay-Tooltip`"
          >
            Просрочка расчётного начала работ, ч
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_execution-date"
          :data-testid="`${dataTestid}-HeadRow-ThExecutionDate`"
        >
          Дата выполнения
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_type"
          :data-testid="`${dataTestid}-HeadRow-ThType`"
        >
          Тип
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_name"
          :data-testid="`${dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_designation"
          :data-testid="`${dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_demand"
          :data-testid="`${dataTestid}-HeadRow-ThDemand`"
        >
          Потребность по ПЗ
        </YTableTh>

        <YTableTh
          class="table-pt-by-entity__th table-pt-by-entity__th_deficit"
          :data-testid="`${dataTestid}-HeadRow-ThDeficit`"
        >
          Дефицит по ПЗ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-for="(task, idx) of tasks" :key="task.id">
        <YTableRow
          class="table-pt-by-entity__row table-pt-by-entity__row_pt"
          :class="{
            'table-pt-by-entity__row_not-deficit': props.summaryByParent
              ? getSummaryDeficit(task) === 0
              : task.items.every(item => item.deficit === 0)
          }"
          :data-testid="`${dataTestid}-Row${task.id}`"
        >
          <!-- № -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-Number`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Номер ПЗ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-PTNumber`"
            :rowspan="task.items.length + 1 || 2"
          >
            <ProductionTaskNumber :production-task-id="task.id" />
          </YTableTd>

          <!-- Расчетное начало работ -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :class="{
              link: isOperationByPtAvailable(task)
            }"
            :data-testid="`${dataTestid}-Row${task.id}-CalculateStartTime`"
            :rowspan="task.items.length + 1 || 2"
            @click="handleClickOnCalculateStartTime(task)"
          >
            {{ getLocalDateAndTime(task.calculateStartTime, true) }}
          </YTableTd>

          <!-- Начало работ -->
          <YTableTd
            class="table-pt-by-entity__td center link"
            :data-testid="`${dataTestid}-Row${task.id}-StartTime`"
            :rowspan="task.items.length + 1 || 2"
            @click="handleClickOnStartTime(task)"
          >
            {{ getLocalDateAndTime(task.startTime, true) }}
          </YTableTd>

          <!-- Просрочка начала работ -->
          <YTableTd
            v-number-colored
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-StartTimeDelay`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ getDelayTime(task.startTimeDelay) }}
          </YTableTd>

          <!-- Просрочка расчётного начала работ -->
          <YTableTd
            v-number-colored
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-CalculatedStartTimeDelay`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ getDelayTime(task.calculatedStartTimeDelay) }}
          </YTableTd>

          <!-- Дата выполнения -->
          <YTableTd
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}-ExecutionDate`"
            :rowspan="task.items.length + 1 || 2"
          >
            {{ getLocalDate(task.dateExecution, '-') }}
          </YTableTd>
        </YTableRow>

        <YTableRow
          v-for="(item, itemIndex) in task.items"
          :key="`${task.id}-${item.id}`"
          class="table-pt-by-entity__row table-pt-by-entity__row_entity"
          :class="{
            'table-pt-by-entity__row_not-deficit': props.summaryByParent
              ? getSummaryDeficit(task) === 0
              : item.deficit === 0
          }"
          :data-testid="`${dataTestid}-Row${task.id}+${item.id}`"
        >
          <!-- Тип -->
          <YTableTd
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type`"
          >
            <div
              class="table-pt-by-entity__wrapper"
              :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type-Wrapper`"
            >
              <YBadges
                class="table-pt-by-entity__badges"
                type="contrast-blue"
                disabled
                :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Type-Wrapper-Badges`"
                :text="item.typeLabel"
              />
            </div>
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            v-permission-disabled="getCatalogEntityViewPermission(item.type)"
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Name`"
            @click="handleClickOnName(item)"
          >
            <TableNameCell
              class="table-pt-by-entity__name-cell"
              :attention="item.attention"
              :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Name-Cell`"
              :description="item.description"
              :discontinued="item.discontinued"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-pt-by-entity__td"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Designation`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Потребность по ПЗ -->
          <YTableTd
            v-if="!props.summaryByParent || itemIndex === 0"
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Demand`"
            :rowspan="props.summaryByParent ? task.items.length : 1"
          >
            {{
              props.summaryByParent
                ? props.summaryByParent.needByProductionTask.get(task.id) ?? 0
                : item.demand
            }}
          </YTableTd>

          <!-- Дефицит по ПЗ -->
          <YTableTd
            v-if="!props.summaryByParent || itemIndex === 0"
            v-number-colored
            class="table-pt-by-entity__td center"
            :data-testid="`${dataTestid}-Row${task.id}+${item.id}-Deficit`"
            :rowspan="props.summaryByParent ? task.items.length : 1"
          >
            {{ props.summaryByParent ? getSummaryDeficit(task) : item.deficit }}
          </YTableTd>
        </YTableRow>
      </template>

      <Teleport to="body">
        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalCbed`"
          :open="state.isShowCbedModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${dataTestid}-ModalProduct`"
          :open="state.isShowProductModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  ITablePTByEntityEmit,
  ITablePTByEntityItem,
  ITablePTByEntityProps,
  ITablePTByEntityTask
} from '@/components/ProductionTask/interface';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { getTimeHoursFromMinutes } from '@/utils/date/default-date';
import { IzdType, openInNewTab } from '@pksep/zod-shared';
import { reactive } from 'vue';
import { RouteLocationResolved, useRouter } from 'vue-router';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

defineOptions({
  name: 'TablePTByEntity'
});

const props = withDefaults(defineProps<ITablePTByEntityProps>(), {
  dataTestid: 'TablePTByEntity',
  isErrorFetch: false
});
const emit = defineEmits<ITablePTByEntityEmit>();

const router = useRouter();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

/** Возвращает общий дефицит ПЗ, не дублируя его на каждой сущности родителя. */
const getSummaryDeficit = (task: ITablePTByEntityTask): number => {
  // Отсутствующее в сводной ПЗ не имеет текущего дефицита.
  return props.summaryByParent?.deficitByProductionTask.get(task.id) ?? 0;
};

const state = reactive<{
  selectedId: number | null;
  isShowCbedModal: boolean;
  isShowProductModal: boolean;
}>({
  selectedId: null,
  isShowCbedModal: false,
  isShowProductModal: false
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowProductModal = false;
  state.selectedId = null;
};

const handleClickOnName = (item: ITablePTByEntityItem): void => {
  // Не открываем краткую информацию без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(item.type)) return;

  state.selectedId = item.id;

  switch (item.type) {
    case IzdType.product:
      state.isShowProductModal = true;
      break;

    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;
  }
};

const isOperationByPtAvailable = (task: ITablePTByEntityTask): boolean => {
  return Boolean(
    task.calculateStartTime &&
      task.operationId &&
      task.productionEntityId &&
      task.productionEntityType
  );
};

const handleClickOnCalculateStartTime = (task: ITablePTByEntityTask): void => {
  if (!isOperationByPtAvailable(task)) return;

  emit('open-operation-by-pt', task);
};

/**
 * Возвращает просрочку в часах для отображения в таблице.
 * @param delay Просрочка в минутах.
 * @returns Просрочка в часах или прочерк при отсутствии значения.
 */
const getDelayTime = (delay?: number | null): string => {
  // Ноль является валидным значением просрочки, поэтому проверяем тип.
  return typeof delay === 'number' ? getTimeHoursFromMinutes(delay) : '-';
};

const handleClickOnStartTime = (item: ITablePTByEntityTask): void => {
  let route: RouteLocationResolved;
  if (item.type === IzdType.detal) {
    route = router.resolve({
      name: 'task-by-equipment',
      params: {
        taskId: item.id,
        equipmentId: item.equipmentId
      },
      query: {}
    });
  } else {
    route = router.resolve({
      name: 'task-by-user',
      params: {
        taskId: item.id,
        userId: item.userId
      }
    });
  }

  openInNewTab(route.fullPath);
};
</script>

<style scoped>
th.table-pt-by-entity__th {
  hyphens: auto;
  height: 66px;
}

.table-pt-by-entity .table-pt-by-entity__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.table-pt-by-entity__th_number {
  width: 40px;
}

.table-pt-by-entity__th_type {
  width: 55px;
}

.table-pt-by-entity__th_pt-number {
  width: 65px;
}

.table-pt-by-entity__th_start-time,
.table-pt-by-entity__th_start-time-delay,
.table-pt-by-entity__th_calculated-start-time-delay,
.table-pt-by-entity__th_calculated-start-time {
  width: 90px;
}

.table-pt-by-entity__th_demand {
  width: 80px;
}

.table-pt-by-entity__th_execution-date {
  width: 90px;
}

.table-pt-by-entity__th_name {
  width: 180px;
}

.table-pt-by-entity__th_designation {
  width: 140px;
}

.table-pt-by-entity__th_deficit {
  width: 80px;
}

.table-pt-by-entity__row_pt:first-child:has(+ .table-pt-by-entity__row_entity)
  + .table-pt-by-entity__row_entity
  .table-pt-by-entity__td {
  border-top: 0.5px transparent solid;
}

.table-pt-by-entity__row_entity .table-pt-by-entity__td:first-child {
  border-left: 0.5px var(--border-table) solid;
}

.table-pt-by-entity__row_entity:last-child .table-pt-by-entity__td {
  border-bottom: 0.5px transparent solid;
}

.table-pt-by-entity__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.table-pt-by-entity__td_deficit {
  color: var(--status-errorDark);
}

.table-pt-by-entity__wrapper {
  display: flex;
  justify-content: center;
}

.table-pt-by-entity__row_not-deficit {
  background-color: var(--button-neutral-color);
}
</style>
