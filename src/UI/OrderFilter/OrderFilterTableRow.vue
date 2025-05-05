<template>
  <OrderFilterTooltip
    :product="item.productName"
    :buyer="item.buyerName"
    ref="tooltip"
  >
    <YTableRowNew
      :key="item.id"
      class="order-filter-table-row"
      @mouseenter="unmountMouseEnter"
      @mouseleave="unmountMouseLeave"
      v-bind="$attrs"
    >
      <YTableTd class="order-filter-table-row__td order-filter-table-row__cell">
        <div class="order-filter-table-row__cell-wrapper">
          <YCheckbox
            size="small"
            v-model="item.selected"
            class="order-filter-table-row__checkbox"
            @click.stop
            @change="(isSelected: boolean) => handleSelect(item, isSelected)"
          />
        </div>
      </YTableTd>

      <YTableTd class="order-filter-table-row__td order-filter-table-row__cell">
        {{ item.name }}
      </YTableTd>

      <YTableTd class="order-filter-table-row__td order-filter-table-row__cell">
        <template v-if="item.urgentDate">
          {{ dateToFormat(item.urgentDate) }}
        </template>

        <template v-else> - </template>
      </YTableTd>

      <YTableTd class="order-filter-table-row__td order-filter-table-row__cell">
        <template v-if="item.planeDate">
          {{ dateToFormat(item.planeDate) }}
        </template>

        <template v-else> - </template>
      </YTableTd>
    </YTableRowNew>
  </OrderFilterTooltip>
</template>

<script setup lang="ts">
import {
  IOrderFilterTableItemWithSelect,
  IOrderFilterTableRowEmit,
  IOrderFilterTableRowProps
} from '@/UI/OrderFilter/interface';
import OrderFilterTooltip from '@/UI/OrderFilter/OrderFilterTooltip.vue';
import { dateToFormat } from '@sep-erp-server/zod-shared';
import { useTemplateRef } from 'vue';

defineOptions({
  name: 'OrderFilterTableRow',
  inheritAttrs: false
});

const tooltipRef =
  useTemplateRef<InstanceType<typeof OrderFilterTooltip>>('tooltip');

defineProps<IOrderFilterTableRowProps>();
const emit = defineEmits<IOrderFilterTableRowEmit>();

const unmountMouseEnter = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (target && tooltipRef.value) tooltipRef.value?.handleMouseEnter(target);
};

const unmountMouseLeave = () => {
  tooltipRef.value.handleMouseLeave();
};

const handleSelect = (
  item: IOrderFilterTableItemWithSelect,
  isSelected: boolean
) => emit('unmount-select', item, isSelected);
</script>

<style scoped>
.order-filter-table-row {
  transition: all 0.2s ease;
  cursor: pointer;
}
.order-filter-table-row:hover {
  background-color: var(--blue11);
}

.order-filter-table-row__cell:first-child {
  min-width: 50px;
  width: 50px;
}

.order-filter-table-row__cell:nth-child(2) {
  width: 160px;
}
.order-filter-table-row__cell:nth-child(3) {
  width: 120px;
}
.order-filter-table-row__cell:nth-child(4) {
  width: 100px;
}

.order-filter-table-row__cell-wrapper {
  display: flex;
  justify-content: center;
}
</style>
