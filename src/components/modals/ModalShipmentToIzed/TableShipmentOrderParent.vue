<template>
  <YTable
    class="table-shipment-order-parent"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRow
        class="table-shipment-order-parent"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_designation"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_image"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_number-order"
          :data-testid="`${props.dataTestid}-HeadRow-NumberCustomerOrder`"
        >
          № Заказа покупателя(ЗП)
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_date-order"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_planned-shipment-date"
          :data-testid="`${props.dataTestid}-HeadRow-PlannedShipmentDate`"
        >
          Дата плановой отгрузки
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_warehouse-rediness"
          :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate`"
        >
          Дата плановой готовности склада
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_calculated-create-time"
          :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime`"
        >
          Требуемое время готовности...
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_count"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_demand"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-shipment-order-parent__th table-shipment-order-parent__th_deficit"
          :data-testid="`${props.dataTestid}-HeadRow-DeficitOnOrder`"
        >
          Дефицит на заказ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <TableParentRow
        v-for="(item, idx) in props.items"
        :key="item.id"
        :item="item"
      >
        <template #default="{ handleToggle }">
          <!-- № -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
            @click="handleClickOpen(handleToggle, item)"
          >
            {{ idx + 1 }}
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
          >
            <TableNameCell
              class="table-shipment-order-parent__name"
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
              :is-link="false"
            >
              {{ item.name }}
            </TableNameCell>
          </YTableTd>

          <!-- Фото -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
          >
            <TableImage :ava-alt="item.name" :ava-path="item.image" />
          </YTableTd>

          <!-- № Заказа покупателя (ЗП) -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-NumberCustomerOrder`"
          >
            {{ item.numberCustomerOrder }}
          </YTableTd>

          <!-- Дата заказа -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
          >
            {{ getLocalDateAndTime(item.dateOrderd, true) }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-PlannedShipmentDate`"
          >
            {{ getLocalDate(item.plannedShipmentDate) }}
          </YTableTd>

          <!-- Дата плановой готовности склада -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
          >
            {{ getLocalDate(item.warehouseReadinessDate) }}
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
          >
            {{ getLocalDateAndTime(item.calculatedCreateTime, true) }}
          </YTableTd>

          <!-- Кол-во на заказ -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
          >
            {{ item.countOnOrder }}
          </YTableTd>

          <!-- Потребность на заказ -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит на заказ -->
          <YTableTd
            v-number-colored
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
          >
            {{ item.deficitOnOrder }}
          </YTableTd>
        </template>
      </TableParentRow>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableShipmentOrderParentEmit,
  ITableShipmentOrderParentItem,
  ITableShipmentOrderParentProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';

defineOptions({
  name: 'TableShipmentOrderParent'
});

const props = withDefaults(defineProps<ITableShipmentOrderParentProps>(), {
  dataTestid: 'TableShipmentOrderParent'
});

const emit = defineEmits<ITableShipmentOrderParentEmit>();

const handleClickOpen = (
  callback: () => void,
  item: ITableShipmentOrderParentItem
): void => {
  callback();

  if (
    item.neo4jChildrens.length &&
    item.childrens.length !== item.neo4jChildrens.length
  ) {
    emit('load-childrens', item);
  }
};
</script>

<style scoped>
.table-shipment-order-parent {
}

th.table-shipment-order-parent__th {
  line-height: 100%;
}

.table-shipment-order-parent__th_number,
.table-shipment-order-parent__th_designation,
.table-shipment-order-parent__th_name {
  width: 160px;
}

.table-shipment-order-parent__th_image,
.table-shipment-order-parent__th_number-order,
.table-shipment-order-parent__th_date-order,
.table-shipment-order-parent__th_planned-shipment-date,
.table-shipment-order-parent__th_warehouse-rediness,
.table-shipment-order-parent__th_calculated-create-time,
.table-shipment-order-parent__th_count,
.table-shipment-order-parent__th_demand,
.table-shipment-order-parent__th_coming-order,
.table-shipment-order-parent__th_deficit,
.table-shipment-order-parent__td {
  width: 100px;
}
</style>
