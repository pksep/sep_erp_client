<template>
  <YTable
    class="table-stock-order-parent"
    :data-testid="`${props.dataTestid}-Table`"
  >
    <template #head>
      <YHeadTableRow
        class="table-stock-order-parent"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_designation"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_image"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_number-order"
          :data-testid="`${props.dataTestid}-HeadRow-NumberStorageOrder`"
        >
          № Заказа склада (ЗС)
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_date-order"
          :data-testid="`${props.dataTestid}-HeadRow-DateOrder`"
        >
          Дата заказа
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_warehouse-rediness"
          :data-testid="`${props.dataTestid}-HeadRow-WarehouseReadinessDate`"
        >
          Дата плановой готовности склада
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_calculated-create-time"
          :data-testid="`${props.dataTestid}-HeadRow-CalculatedCreateTime`"
        >
          Требуемое время готовности...
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_count"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_demand"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_coming-order"
          :data-testid="`${props.dataTestid}-HeadRow-ComingOrder`"
        >
          Оприходо-вано по заказу
        </YTableTh>

        <YTableTh
          class="table-stock-order-parent__th table-stock-order-parent__th_deficit"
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
        :prefix="idx + 1"
        @click="handleClickOnRow(item)"
      >
        <template
          #default="{ item, handleToggle, idx: childrenIdx, lvl, prefix }"
        >
          <!-- №  -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
            @click="handleClickOpen(handleToggle, item)"
          >
            <div :style="`padding-left:${(lvl - 1) * 8}px`">
              {{ lvl > 1 ? `${prefix}.${childrenIdx + 1}` : prefix }}
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
          >
            <TableNameCell
              class="table-stock-order-parent__name"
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
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
          >
            <TableImage
              class="table-stock-order-parent__image"
              :ava-alt="item.name"
              :ava-path="item.image"
            />
          </YTableTd>

          <!-- № Заказа покупателя (ЗП) -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-NumberStorageOrder`"
          >
            {{ item.numberStorageOrder }}
          </YTableTd>

          <!-- Дата заказа -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
          >
            {{ getLocalDateAndTime(item.dateOrderd, true) }}
          </YTableTd>

          <!-- Дата плановой готовности склада -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
          >
            {{ getLocalDateAndTime(item.warehouseReadinessDate) }}
          </YTableTd>

          <!-- Требуемое вермя готовности -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
          >
            {{ getLocalDate(item.calculatedCreateTime) }}
          </YTableTd>

          <!--  кол-во на заказ -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
          >
            {{ item.countOnOrder }}
          </YTableTd>

          <!-- Потребность на заказ -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Оприходовано по заказу -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-ComingOrder`"
          >
            {{ item.comingOrder }}
          </YTableTd>

          <!-- Дефицит на заказ -->
          <YTableTd
            v-number-colored
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
          >
            {{ item.deficitOnOrder }}
          </YTableTd>
        </template>
      </TableParentRow>

      <Teleport to="body">
        <ModalWorker
          data-testid="ModalShipmentsToIzed-ModalWorker"
          :open="state.isShowWorkerModal"
          :stock-order-id="state.selectedId"
          @unmount-change-stock-order-item="unnmountChangeStockOrderItem"
          @unmount-close="unmounCloseModal"
          @unmount-delete-stock-order="unmountDeleteStockOrder"
          @unmount-delete-stock-order-item="unmountDeleteStockOrderItem"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import {
  ITableStockOrderParentEmit,
  ITableStockOrderParentItem,
  ITableStockOrderParentProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { ModelStockOrder, ModelStockOrderItem } from '@pksep/zod-shared';
import { defineAsyncComponent, reactive } from 'vue';

const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);

defineOptions({
  name: 'TableStockOrderParent'
});

const props = withDefaults(defineProps<ITableStockOrderParentProps>(), {
  dataTestid: 'TableStockOrderParent'
});

const emit = defineEmits<ITableStockOrderParentEmit>();

const state = reactive<{
  loadedItem: number[];
  isShowWorkerModal: boolean;
  selectedId: number | null;
}>({
  loadedItem: [],
  isShowWorkerModal: false,
  selectedId: null
});

const unmounCloseModal = (): void => {
  state.isShowWorkerModal = false;
  state.selectedId = null;
};

const unnmountChangeStockOrderItem = (
  newStockOrder: ModelStockOrderItem,
  oldStockOrder: ModelStockOrderItem
): void => {
  emit('unmount-change-stock-order-item', newStockOrder, oldStockOrder);
};

const unmountDeleteStockOrder = (stockOrder: ModelStockOrder): void => {
  emit('unmount-delete-stock-order', stockOrder);
};

const unmountDeleteStockOrderItem = (
  stockOrderItem: ModelStockOrderItem
): void => {
  emit('unmount-delete-stock-order-item', stockOrderItem);
};

const handleClickOnRow = (item: ITableStockOrderParentItem): void => {
  state.isShowWorkerModal = true;
  state.selectedId = item.id;
};

const handleClickOpen = (
  callback: () => void,
  item: ITableStockOrderParentItem
): void => {
  callback();

  if (item.neo4jChildrens.length && !state.loadedItem.includes(item.id)) {
    emit('load-childrens', item);
    state.loadedItem.push(item.id);
  }
};
</script>

<style scoped>
.table-stock-order-parent {
}

th.table-stock-order-parent__th {
  line-height: 100%;
}

.table-stock-order-parent__th_number,
.table-stock-order-parent__th_designation,
.table-stock-order-parent__th_name {
  width: 160px;
}

.table-stock-order-parent__th_image,
.table-stock-order-parent__th_number-order,
.table-stock-order-parent__th_date-order,
.table-stock-order-parent__th_warehouse-rediness,
.table-stock-order-parent__th_calculated-create-time,
.table-stock-order-parent__th_count,
.table-stock-order-parent__th_demand,
.table-stock-order-parent__th_coming-order,
.table-stock-order-parent__th_deficit,
.table-stock-order-parent__td {
  width: 100px;
}
</style>
