<template>
  <YTableTd class="table-td-operation" :class="tdClass" :data-testid>
    <div
      class="table-td-operation__wrapper"
      :data-testid="`${dataTestid}-Wrapper`"
    >
      <div class="table-td-operation__info">
        <div v-if="id" class="table-td-operation__time-wrapper">
          <YIcon
            class="table-td-operation__icon"
            height="12"
            name="time"
            width="12"
          />

          <YTooltip
            class="table-td-operation__tootlip table-td-operation__tootlip"
            hint-class="table-td-operation__hint_planed"
            :hint="tooltipPlannedTime"
            :position="positionTooltip"
          >
            <div class="table-td-operation__time">
              {{ getTimeFromMinute(executionTime || 0) }}
            </div>
          </YTooltip>
        </div>

        <div v-if="id" class="table-td-operation__tootlip_count-wrapper">
          <YTooltip
            class="table-td-operation__tootlip table-td-operation__tootlip_count"
            :hint="tootlipCount"
            :position="positionTooltip"
          >
            <div class="table-td-operation__count-ellipsis-wrapper">
              <div
                class="table-td-operation__count"
                :data-testid="`${dataTestid}-Wrapper-Count`"
              >
                {{ finishedCount }}/{{ count }}
              </div>
            </div>
          </YTooltip>
        </div>
      </div>

      <div
        class="table-td-operation__name"
        :class="{ link: !isEmpty }"
        @click="!isEmpty && handleClickOnOperation()"
      >
        <div class="table-td-operation__name-content">
          <slot v-if="!isEmpty"></slot>

          <template v-else> - </template>
        </div>
      </div>

      <div class="table-td-operation__bottom">
        <div
          v-if="dateExecute"
          class="table-td-operation__date"
          :class="{
            'table-td-operation__date_red':
              isDateAtteintion ||
              isPrevDateLate ||
              isNotExistTime ||
              isTimeAttention
          }"
        >
          {{ getLocalDateAndTime(dateExecute, true) }}
        </div>

        <div class="table-td-operation__icons">
          <template v-if="id">
            <div class="table-td-operation__icon-wrapper">
              <TableTimeAttentionIcon
                v-if="isTimeAttention"
                class="table-td-operation__tooltip"
                :position-tooltip="positionTooltip"
              />
            </div>

            <YTooltip
              v-if="isShowMaterialInfo"
              class="table-td-operation__tootlip"
              :hint="tooltipStorage"
              :position="positionTooltip"
            >
              <div class="table-td-operation__icon-wrapper">
                <YIcon
                  class="table-td-operation__icon"
                  height="18"
                  name="materials"
                  width="18"
                />

                <YIcon
                  v-if="isHasMaterial"
                  class="table-td-operation__icon table-td-operation__icon_plus"
                  height="18"
                  name="plus"
                  width="18"
                />

                <YIcon
                  v-else
                  class="table-td-operation__icon table-td-operation__icon_cross"
                  height="18"
                  name="cross-large"
                  width="18"
                />
              </div>
            </YTooltip>

            <div class="table-td-operation__icon-wrapper">
              <TableIsNotExistTimeIcon
                v-if="isNotExistTime"
                class="table-td-operation__tooltip"
                :position-tooltip
              />
            </div>
          </template>
        </div>
      </div>
    </div>
  </YTableTd>
</template>

<script setup lang="ts">
import {
  ITableTdOperationEmit,
  ITableTdOperationExtensionProps
} from '@/UI/Table/interface';
import TableIsNotExistTimeIcon from '@/UI/Table/TableIsNotExistTimeIcon.vue';
import TableTimeAttentionIcon from '@/UI/Table/TableTimeAttentionIcon.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import getAlertDateClass from '@/utils/date/get-alert-date-class';
import { getTimeFromMinute } from '@/utils/time';
import { computed } from 'vue';

defineOptions({
  name: 'TableTdOperation'
});

const props = withDefaults(defineProps<ITableTdOperationExtensionProps>(), {
  dataTestid: 'TableTdOperation',
  isShowMaterialInfo: false,
  dateExecute: undefined,
  isHasMaterial: false,
  positionTooltip: 'bottom-left'
});

const emit = defineEmits<ITableTdOperationEmit>();

const isStartedOperation = computed(
  () =>
    props.count > 0 &&
    props.finishedCount > 0 &&
    props.finishedCount < props.count
);

const isFinishedOperation = computed(() => props.finishedCount >= props.count);

const isQueueOperation = computed(
  () => props.finishedCount === 0 && props.count > 0
);

const isEmpty = computed(
  () => props.count === undefined || props.count === null
);

const isTimeAttention = computed(() => {
  if (props.dateExecute) {
    return !props.isCorrectDate;
  }

  return false;
});

const isNotExistTime = computed(() => !props.mainTime || props.mainTime <= 0);
const isPrevDateLate = computed<boolean>(() => {
  if (!props.prevDateExecute) return false;

  return new Date(props.dateExecute) < new Date(props.prevDateExecute);
});

const isDateAtteintion = computed<boolean>(() => {
  return Boolean(getAlertDateClass(props.dateExecute, props.startTime));
});

const tootlipCount = computed(
  () => `Сделано ${props.finishedCount || 0} из ${props.count || 0}`
);

const tooltipPlannedTime = computed(() => `Оставшееся время в ч/мин`);

const tooltipStorage = computed(() => {
  if (props.isHasMaterial) return 'Материал есть на складе';
  return 'Материала недостаточно для производства';
});

const tdClass = computed(() => [
  {
    'table-td-operation_started': isStartedOperation.value,
    'table-td-operation_finished': isFinishedOperation.value,
    'table-td-operation_queue': isQueueOperation.value,
    'table-td-operation_empty': isEmpty.value
  }
]);

const handleClickOnOperation = (): void => {
  emit('unmount-click', props.id);
};
</script>

<style scoped>
:deep(td.table-td.table-td-operation),
:deep(td.table-yui-kit__td.table-td-operation) {
  text-align: center;
  position: relative;
  vertical-align: top;
  padding: 0;
  min-height: var(--table-td-operation-min-height, 125px);
}

.table-td-operation__wrapper {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  gap: 5px;
  width: 100%;
  min-height: var(--table-td-operation-min-height, 125px);
  height: 100%;
  box-sizing: border-box;
  padding: max(0px, calc(5px - var(--td-vertical-padding, 0px)))
    max(0px, calc(5px - var(--td-horizontal-padding, 0px)));
  margin: 0;
}

.table-td-operation__count {
  font-weight: 700;
}

.table-td-operation_finished {
  background-color: var(--table-surface-card-green);
}

.table-td-operation_started {
  background-color: var(--table-surface-card-blue);
}

.table-td-operation_queue {
  background-color: var(--table-surface-card-orange);
}

.table-td-operation_empty {
  background-color: var(--table-surface);
}

.table-td-operation__info {
  display: flex;
  justify-content: space-between;
  min-width: 0;
  gap: 5px;
  align-self: stretch;
  margin: 0;

  font-size: 12px;
  font-weight: 700;
}

.table-td-operation__time-wrapper {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  flex-shrink: 0;
}

.table-td-operation__tootlip_count-wrapper {
  display: block;
  min-width: 0;
  max-width: 50px;
  margin-left: auto;
  flex: 0 1 auto;
  overflow: hidden;
  text-overflow: ellipsis;
}

.table-td-operation__tootlip_count {
  display: block;
  min-width: 0;
  max-width: 100%;
}

.table-td-operation__count-ellipsis-wrapper {
  display: block;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.table-td-operation__count {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
  max-width: 100%;
}

.table-td-operation__date {
  font-size: 12px;
}

.table-td-operation__icons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 18px;
}

.table-td-operation__icons .table-td-operation__icon-wrapper {
  flex: 1 1 0;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:first-child {
  display: flex;
  justify-content: flex-start;
}

.table-td-operation__icons .table-td-operation__icon-wrapper:last-child {
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.table-td-operation__name {
  display: flex;
  align-items: center;
  align-self: stretch;
  justify-self: stretch;
  min-height: 0;
  height: 100%;
  width: 100%;
  margin: 0;
  text-align: center;
}

.table-td-operation__name-content {
  display: -webkit-box;
  width: 100%;
  min-height: 0;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-bottom: 1px;

  font-size: 14px;
}

:global(.table-td-operation__hint_planed) {
  width: 246px !important;
  text-align: center;
}

:global(.table-td-operation__hint_late) {
  width: 339px !important;
  text-align: center;
}

.table-td-operation__icon_plus {
  color: var(--success-color);
}

.table-td-operation__icon_cross,
.table-td-operation__date_red {
  color: var(--status-errorDark);
}

.table-td-operation__bottom {
  display: flex;
  flex-direction: column;
  gap: 5px;
  align-self: stretch;
  margin: 0;
  text-align: center;
}

:is([data-theme='dark'], .theme-dark) .table-td-operation__name.link {
  color: var(--text-primary);
}
</style>
