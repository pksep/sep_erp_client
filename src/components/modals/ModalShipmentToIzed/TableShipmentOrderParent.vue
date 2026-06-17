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
          Требуемое время готовности текущей сущности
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
        class="table-shipment-order-parent__row"
        :item="item"
        :prefix="idx + 1"
      >
        <template
          #default="{
            handleToggle,
            item,
            idx: childrenIdx,
            lvl,
            prefix,
            isOpen
          }"
        >
          <!-- № -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
            @click="handleClickOpen(handleToggle, item)"
          >
            <div
              class="table-shipment-order-parent__number"
              :style="`padding-left:${(lvl - 1) * 8}px`"
            >
              <YIcon
                v-if="item.neo4jChildrens.length"
                class="table-shipment-order-parent__icon"
                name="chevron-down"
                :class="{
                  'table-shipment-order-parent__icon_active': isOpen
                }"
              />
              {{ lvl > 1 ? `${prefix}.${childrenIdx + 1}` : prefix }}
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
            @click="handleClickToOpenShipments(item)"
          >
            <TableNameCell
              class="table-shipment-order-parent__name"
              :attention="item.attention"
              :description="item.description"
              :discontinued="item.discontinued"
              :is-link="false"
            >
              <template #default>
                {{ item.name }}
              </template>

              <template #icons>
                <ParentIcon @click.stop />
              </template>
            </TableNameCell>
          </YTableTd>

          <!-- Фото -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
            @click="handleClickToOpenShipments(item)"
          >
            <TableImage :ava-alt="item.name" :ava-path="item.image" />
          </YTableTd>

          <!-- № Заказа покупателя (ЗП) -->
          <YTableTd
            class="table-shipment-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-NumberCustomerOrder`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ item.numberCustomerOrder }}
          </YTableTd>

          <!-- Дата заказа -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ getLocalDateAndTime(item.dateOrderd, true) }}
          </YTableTd>

          <!-- Дата плановой отгрузки -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-PlannedShipmentDate`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ getLocalDate(item.plannedShipmentDate) }}
          </YTableTd>

          <!-- Дата плановой готовности склада -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ getLocalDate(item.warehouseReadinessDate) }}
          </YTableTd>

          <!-- Требуемое время готовности -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ getLocalDateAndTime(item.calculatedCreateTime, true) }}
          </YTableTd>

          <!-- Кол-во на заказ -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ item.countOnOrder }}
          </YTableTd>

          <!-- Потребность на заказ -->
          <YTableTd
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Дефицит на заказ -->
          <YTableTd
            v-number-colored
            class="table-shipment-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
            @click="handleClickToOpenShipments(item)"
          >
            {{ item.deficitOnOrder }}
          </YTableTd>
        </template>
      </TableParentRow>

      <Teleport to="body">
        <ModalShipments
          :id-shipments="state.selectedId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import {
  ITableShipmentOrderParentEmit,
  ITableShipmentOrderParentItem,
  ITableShipmentOrderParentProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import ParentIcon from '@/UI/Icons/ParentIcon.vue';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { reactive } from 'vue';

defineOptions({
  name: 'TableShipmentOrderParent'
});

const props = withDefaults(defineProps<ITableShipmentOrderParentProps>(), {
  dataTestid: 'TableShipmentOrderParent'
});

const emit = defineEmits<ITableShipmentOrderParentEmit>();

const state = reactive<{
  loadedItem: number[];
  selectedId: number | null;
  isShowShipmentModal: boolean;
}>({
  loadedItem: [],
  isShowShipmentModal: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowShipmentModal = false;
  state.selectedId = null;
};

const handleClickOpen = (
  callback: () => void,
  item: ITableShipmentOrderParentItem
): void => {
  callback();

  if (item.neo4jChildrens.length && !state.loadedItem.includes(item.id)) {
    emit('load-childrens', item);
    state.loadedItem.push(item.id);
  }
};

const handleClickToOpenShipments = (
  item: ITableShipmentOrderParentItem
): void => {
  state.selectedId = item.id;
  state.isShowShipmentModal = true;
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

.table-shipment-order-parent__number {
  display: flex;

  gap: 5px;
  align-items: center;
}

.table-shipment-order-parent__icon {
  transition: transform 0.3s ease;
}

.table-shipment-order-parent__icon_active {
  transform: rotate(-90deg);
}
</style>
