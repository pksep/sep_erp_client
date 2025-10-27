<template>
  <BaseTooltip
    :isTeleport="isHideTooltip"
    class="order-suppliers-tooltip"
    :data-testid="`${props.dataTestid}`"
  >
    <template #default="{ handleMouseLeave, handleMouseEnter }">
      <slot :handle-mouse-enter :handle-mouse-leave />
    </template>

    <template #hint>
      <table
        class="order-suppliers-tooltip__table tooltip-table"
        :data-testid="`${props.dataTestid}-Table`"
      >
        <thead
          class="order-suppliers-tooltip__head tooltip-table__head"
          :data-testid="`${props.dataTestid}-Table-Head`"
        >
          <tr
            class="order-suppliers-tooltip__head-row"
            :data-testid="`${props.dataTestid}-Table-Head-Row`"
          >
            <th class="order-suppliers-tooltip__th tooltip-table__th">
              Обозначение
            </th>

            <th
              class="order-suppliers-tooltip__th tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThName`"
            >
              Наименование
            </th>

            <th
              class="order-suppliers-tooltip__th order-suppliers-tooltip__th_count tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThCount`"
            >
              Кол-во
            </th>

            <th
              class="order-suppliers-tooltip__th tooltip-table__th"
              :data-testid="`${props.dataTestid}-Table-Head-Row-ThNote`"
            >
              Примечание
            </th>
          </tr>
        </thead>

        <tbody
          class="order-suppliers-tooltip__body"
          :data-testid="`${props.dataTestid}-Table-Body`"
        >
          <tr
            v-for="(item, idx) in items"
            :key="idx"
            class="order-suppliers-tooltip__row tooltip-table__tr"
            :data-testid="`${props.dataTestid}-Row${idx}`"
          >
            <td
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.designation || '-' }}
            </td>

            <td
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.name || '-' }}
            </td>

            <td
              class="order-suppliers-tooltip__td tooltip-table__td center"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
              {{ item.quantity || 0 }} {{ item.edShortName }}
            </td>

            <td
              class="order-suppliers-tooltip__td tooltip-table__td"
              :data-testid="`${props.dataTestid}-Tooltip${idx}-Row-Td`"
            >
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
import { IDataTestidProp } from '@/utils/types/types';
import { computed } from 'vue';

defineOptions({
  name: 'OrderSuppliersTooltip'
});

const props = withDefaults(
  defineProps<
    {
      items: IOrderSuppliersTootilip[];
    } & IDataTestidProp
  >(),
  {
    dataTestid: 'OrderSuppliersTooltip'
  }
);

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
