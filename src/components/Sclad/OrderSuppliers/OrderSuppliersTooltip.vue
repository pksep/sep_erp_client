<template>
  <BaseTooltip :isTeleport="isHideTooltip" class="order-suppliers-tooltip">
    <template #default="{ handleMouseLeave, handleMouseEnter }">
      <slot :handle-mouse-enter :handle-mouse-leave />
    </template>

    <template #hint>
      <table class="order-suppliers-tooltip__table tooltip-table">
        <thead class="order-suppliers-tooltip__head tooltip-table__head">
          <tr class="order-suppliers-tooltip__head-row">
            <th class="order-suppliers-tooltip__th tooltip-table__th">
              Обозначение
            </th>

            <th class="order-suppliers-tooltip__th tooltip-table__th">
              Наименование
            </th>

            <th
              class="order-suppliers-tooltip__th order-suppliers-tooltip__th_count tooltip-table__th"
            >
              Кол-во
            </th>

            <th class="order-suppliers-tooltip__th tooltip-table__th">
              Примечание
            </th>
          </tr>
        </thead>

        <tbody class="order-suppliers-tooltip__body">
          <tr
            v-for="(item, idx) in items"
            :key="idx"
            class="order-suppliers-tooltip__row tooltip-table__tr"
          >
            <td class="order-suppliers-tooltip__td tooltip-table__td">
              {{ item.designation || '-' }}
            </td>

            <td class="order-suppliers-tooltip__td tooltip-table__td">
              {{ item.name || '-' }}
            </td>

            <td class="order-suppliers-tooltip__td tooltip-table__td center">
              {{ item.quantity || 0 }}
            </td>

            <td class="order-suppliers-tooltip__td tooltip-table__td">
              {{ item.note || '-' }}
            </td>
          </tr>
        </tbody>
      </table>
    </template>
  </BaseTooltip>
</template>

<script setup lang="ts">
import { IOrderSuppliersTootilip } from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import BaseTooltip from '@/UI/Tooltip/BaseTooltip.vue';
import { computed } from 'vue';

defineOptions({
  name: 'OrderSuppliersTooltip'
});

const props = defineProps<{
  items: IOrderSuppliersTootilip[];
}>();

const isHideTooltip = computed(() =>
  Boolean(props.items && props.items.length)
);
</script>

<style scoped>
.order-suppliers-tooltip__th_count {
  width: 80px;
}

.order-suppliers-tooltip__table {
  max-width: 800px;
}

.order-suppliers-tooltip__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}
</style>
