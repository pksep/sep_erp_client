<template>
  <div
    class="table-name-cell"
    :class="{ 'table-name-cell_with-footer': isShowFooter }"
    :date-testid="`${dataTestid}`"
  >
    <div v-if="$slots['icons']" class="table-name-cell__states">
      <slot name="icons"></slot>
    </div>

    <div
      class="table-name-cell__wrapper"
      :date-testid="`${dataTestid}-Wrapper`"
    >
      <div
        class="table-name-cell__wrapper-name"
        :class="nameClass"
        :data-testid="`${dataTestid}-Wrapper-Name`"
      >
        <slot></slot>
      </div>

      <div
        class="table-name-cell__states"
        :data-testid="`${dataTestid}-Wrapper-States`"
      >
        <AlertTriangle
          v-if="attention"
          :data-testid="`${dataTestid}-Wrapper-States-Attention`"
          :text="description"
          @click.stop
        />

        <DiscontinuedIcon
          v-if="discontinued"
          :data-testid="`${dataTestid}-Wrapper-States-Discontinued`"
          @click.stop
        />
      </div>
    </div>

    <div
      v-if="isShowFooter"
      class="table-name-cell__footer"
      :data-testid="`${dataTestid}-Footer`"
    >
      <slot v-if="$slots.footer" name="footer"></slot>
      <TableNameFooterStatus
        v-else
        :data-testid="footerDataTestid || `${dataTestid}-FooterStatus`"
        :is-ordered-by-stock-order="isOrderedByStockOrder"
        :is-show-operations="isShowOperations"
        :is-show-readness="isShowReadnessFooter"
        :operations="operations"
        :operations-tooltip="operationsTooltip"
        :readness="normalizedReadness"
        :readness-tooltip="readnessTooltip"
        :storage-tooltip="storageTooltip"
        @unmount-click-operation="emit('unmount-click-operation')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import AlertTriangle from '@/UI/AlertTriangle.vue';
import DiscontinuedIcon from '@/UI/DiscontinuedIcon.vue';
import { ITableNameCellEmit, ITableNameCellProps } from '@/UI/Table/interface';
import TableNameFooterStatus from '@/UI/Table/TableNameFooterStatus.vue';
import { computed, useSlots } from 'vue';

defineOptions({
  name: 'TableNameCell'
});

const props = withDefaults(defineProps<ITableNameCellProps>(), {
  dataTestid: 'TableNameCell',
  isShowOperations: undefined,
  isLink: true
});

const emit = defineEmits<ITableNameCellEmit>();
const slots = useSlots();

const nameClass = computed(() => [
  {
    link: props.isLink
  }
]);

const normalizedReadness = computed(() => Number(props.readness || 0));

const isShowOperations = computed(
  // Позволяем открыть путь без счётчика, если API не возвращает число операций.
  () =>
    props.isShowOperations ??
    (typeof props.operations === 'number' && !Number.isNaN(props.operations))
);

const isShowReadnessFooter = computed(() => {
  const isValidReadness = !Number.isNaN(normalizedReadness.value);

  if (!isValidReadness) return false;

  return props.isShowReadness ?? true;
});

const isShowFooterStatus = computed(
  () =>
    Boolean(props.isOrderedByStockOrder) ||
    isShowOperations.value ||
    isShowReadnessFooter.value
);

const isShowFooter = computed(
  () => Boolean(slots.footer) || isShowFooterStatus.value
);
</script>

<style scoped>
.table-name-cell {
  display: flex;

  flex-direction: column;
  gap: 2px;
  height: 100%;
  width: 100%;
  box-sizing: border-box;
}

.table-name-cell_with-footer {
  padding-bottom: calc(
    var(--td-vertical-padding, 0px) + 21px +
      max(0px, calc(5px - var(--td-vertical-padding, 0px)))
  );
}

.table-name-cell__wrapper {
  display: flex;
  flex: 1;
  min-height: 0;
  gap: 5px;
  justify-content: space-between;
  align-items: center;
}

.table-name-cell__wrapper-name {
  display: flex;
  align-items: center;
  min-width: 0;
  flex-shrink: 1;
}

.table-name-cell__states {
  display: flex;
  flex-shrink: 0;
}

.table-name-cell__footer {
  position: absolute;
  right: var(--td-horizontal-padding, 0px);
  bottom: var(--td-vertical-padding, 0px);
  left: var(--td-horizontal-padding, 0px);
  width: auto;
  flex-shrink: 0;
  padding-bottom: max(0px, calc(5px - var(--td-vertical-padding, 0px)));
}
</style>
