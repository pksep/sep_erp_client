<template>
  <div class="table-name-footer-status" :data-testid="`${dataTestid}`">
    <div
      class="table-name-footer-status__section table-name-footer-status__section_start"
      :data-testid="`${dataTestid}-OperationsWrapper`"
    >
      <YTooltip
        v-if="isShowOperations"
        class="table-name-footer-status__tooltip"
        position="top-center"
        :data-testid="`${dataTestid}-OperationsTooltip`"
        :hint="props.operationsTooltip"
      >
        <div
          class="table-name-footer-status__action table-name-footer-status__action_link link"
          :data-testid="`${dataTestid}-Operations`"
          @click.stop="emit('unmount-click-operation')"
        >
          <YIcon
            class="table-name-footer-status__icon"
            height="16"
            name="connection"
            width="16"
          />

          <span
            v-if="hasOperationsCount"
            class="table-name-footer-status__value table-name-footer-status__value_link"
          >
            {{ props.operations }}
          </span>
        </div>
      </YTooltip>
    </div>

    <div
      class="table-name-footer-status__section table-name-footer-status__section_center"
      :data-testid="`${dataTestid}-StorageWrapper`"
    >
      <div
        v-if="props.isOrderedByStockOrder"
        class="table-name-footer-status__action table-name-footer-status__action_storage"
        :data-testid="`${dataTestid}-Storage`"
        @click.stop
      >
        <YTooltip
          class="storage-icon__tooltip"
          position="top-center"
          :hint="props.storageTooltip"
        >
          <YIcon
            class="table-name-footer-status__storage-icon"
            height="16"
            name="storage"
            width="16"
          />
        </YTooltip>
      </div>
    </div>

    <div
      v-if="props.isShowReadness"
      class="table-name-footer-status__section table-name-footer-status__section_end"
      :data-testid="`${dataTestid}-ReadinessWrapper`"
    >
      <YTooltip
        class="table-name-footer-status__tooltip"
        position="top-center"
        :data-testid="`${dataTestid}-ReadinessTooltip`"
        :hint="props.readnessTooltip"
      >
        <div
          class="table-name-footer-status__action table-name-footer-status__action_readiness"
          :data-testid="`${dataTestid}-ReadinessWrapper-Inner`"
          @click.stop
        >
          <TableProgressCell
            class="table-name-footer-status__progress"
            :dataTestid="`${dataTestid}-Readiness`"
            :percent="normalizedReadness"
          />
        </div>
      </YTooltip>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ITableNameFooterStatusEmit,
  ITableNameFooterStatusProps
} from '@/UI/Table/interface';
import TableProgressCell from '@/UI/Table/TableProgressCell.vue';
import { computed } from 'vue';

defineOptions({
  name: 'TableNameFooterStatus'
});

const props = withDefaults(defineProps<ITableNameFooterStatusProps>(), {
  dataTestid: 'TableNameFooterStatus',
  isOrderedByStockOrder: false,
  isShowOperations: undefined,
  isShowReadness: true,
  operationsTooltip: 'Операции',
  storageTooltip: 'Заказано на склад',
  readnessTooltip: 'Готовность в %'
});

const emit = defineEmits<ITableNameFooterStatusEmit>();

const normalizedReadness = computed(() => Number(props.readness || 0));

const hasOperationsCount = computed(
  () => typeof props.operations === 'number' && !Number.isNaN(props.operations)
);

// Без явного флага сохраняем прежний показ иконки только с числом операций.
const isShowOperations = computed(
  () => props.isShowOperations ?? hasOperationsCount.value
);
</script>

<style scoped>
.table-name-footer-status {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  margin-top: auto;
  width: 100%;
}

.table-name-footer-status__section {
  display: flex;
  min-width: 0;
  max-height: 16px;
}

.table-name-footer-status__section_start {
  justify-content: flex-start;
}

.table-name-footer-status__section_center {
  justify-content: center;
}

.table-name-footer-status__section_end {
  justify-content: flex-end;
}

.table-name-footer-status__tooltip {
  display: flex;
  justify-content: center;
  color: var(--text-brand);
}

.table-name-footer-status__action {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}

.table-name-footer-status__action_link {
  position: relative;
  gap: 4px;
  width: fit-content;
}

.table-name-footer-status__action_link::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: max(80px, 100%);
  height: 32px;
  transform: translate(-50%, -50%);
}

.table-name-footer-status__action_readiness {
  cursor: default;
  color: var(--text-primary);
  text-decoration: none !important;
}

.table-name-footer-status__icon {
  color: var(--text-link);
}

.table-name-footer-status__value {
  line-height: 1;
}

.table-name-footer-status__value_link {
  text-decoration: underline;
}

.table-name-footer-status__storage-icon {
  color: var(--text-link);
}

.table-name-footer-status__progress {
  color: inherit;
}

.table-name-footer-status__action_readiness
  :deep(.table-progress-cell__percent-wrapper) {
  color: inherit;
  text-decoration: none !important;
  width: inherit;
  line-height: 16px;
  white-space: nowrap;
  gap: 4px;
}
</style>
