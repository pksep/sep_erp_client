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
          Требуемое время готовности текущей сущности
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
      >
        <template
          #default="{
            item,
            handleToggle,
            idx: childrenIdx,
            lvl,
            prefix,
            isOpen
          }"
        >
          <!-- №  -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
            @click="handleClickOpen(handleToggle, item)"
          >
            <div
              class="table-stock-order-parent__number"
              :style="`padding-left:${(lvl - 1) * 8}px`"
            >
              <YIcon
                v-if="item.neo4jChildrens.length"
                class="table-stock-order-parent__icon"
                name="chevron-down"
                :class="{
                  'table-stock-order-parent__icon_active': isOpen
                }"
              />
              {{ lvl > 1 ? `${prefix}.${childrenIdx + 1}` : prefix }}
            </div>
          </YTableTd>

          <!-- Обозначение -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
            @click="handleClickOnRow(item)"
          >
            {{ item.designation }}
          </YTableTd>

          <!-- Наименование -->
          <YTableTd
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
            @click="handleClickOnRow(item)"
          >
            <TableNameCell
              class="table-stock-order-parent__name"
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
            class="table-stock-order-parent__td"
            :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
            @click="handleClickOnRow(item)"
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
            @click="handleClickOnRow(item)"
          >
            {{ item.numberStorageOrder }}
          </YTableTd>

          <!-- Дата заказа -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DateOrder`"
            @click="handleClickOnRow(item)"
          >
            {{ getLocalDateAndTime(item.dateOrderd, true) }}
          </YTableTd>

          <!-- Дата плановой готовности склада -->
          <YTableTd
            class="table-stock-order-parent__td center link"
            :data-testid="`${props.dataTestid}-Row${item.id}-WarehouseReadinessDate`"
            @click="handleClickWarehouseReadinessDate(item)"
          >
            {{ getLocalDateAndTime(item.warehouseReadinessDate, true) }}
          </YTableTd>

          <!-- Требуемое вермя готовности -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CalculatedCreateTime`"
            @click="handleClickOnRow(item)"
          >
            {{ getLocalDate(item.calculatedCreateTime) }}
          </YTableTd>

          <!--  кол-во на заказ -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
            @click="handleClickOnRow(item)"
          >
            {{ item.countOnOrder }}
          </YTableTd>

          <!-- Потребность на заказ -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
            @click="handleClickOnRow(item)"
          >
            {{ item.demand }}
          </YTableTd>

          <!-- Оприходовано по заказу -->
          <YTableTd
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-ComingOrder`"
            @click="handleClickOnRow(item)"
          >
            {{ item.comingOrder }}
          </YTableTd>

          <!-- Дефицит на заказ -->
          <YTableTd
            v-number-colored
            class="table-stock-order-parent__td center"
            :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
            @click="handleClickOnRow(item)"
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

        <ModalWorkersForIzd
          :izd="state.workersFotIzd"
          :open="state.isShowWorkersModal"
          :type="state.workersType"
          @unmount-close="unmounCloseModal"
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
import ParentIcon from '@/UI/Icons/ParentIcon.vue';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDate, getLocalDateAndTime } from '@/utils/date/date-to-locale';
import {
  IzdType,
  ModelStockOrder,
  ModelStockOrderItem
} from '@pksep/zod-shared';
import { defineAsyncComponent, reactive } from 'vue';

const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);

const ModalWorkersForIzd = defineAsyncComponent(
  () => import('@/components/Sclad/WorkersForIzd/ModalWorkersForIzd.vue')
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
  isShowWorkersModal: boolean;
  selectedId: number | null;
  workersFotIzd: {
    id: number;
    name: string;
    designation?: string;
  } | null;
  workersType: IzdType | null;
}>({
  loadedItem: [],
  isShowWorkerModal: false,
  isShowWorkersModal: false,
  selectedId: null,
  workersFotIzd: null,
  workersType: null
});

const unmounCloseModal = (): void => {
  state.isShowWorkerModal = false;
  state.isShowWorkersModal = false;
  state.selectedId = null;
  state.workersFotIzd = null;
  state.workersType = null;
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

const handleClickWarehouseReadinessDate = (
  item: ITableStockOrderParentItem
): void => {
  console.log(item);

  state.workersFotIzd = {
    id: item.entityId,
    name: item.name,
    designation: item.designation
  };
  state.workersType = item.type;

  state.isShowWorkersModal = true;
};

const handleClickOnRow = (item: ITableStockOrderParentItem): void => {
  state.isShowWorkerModal = true;
  state.selectedId = item.stockOrderId;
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

.table-stock-order-parent__number {
  display: flex;

  gap: 5px;
  align-items: center;
}

.table-stock-order-parent__icon {
  transition: transform 0.3s ease;
}

.table-stock-order-parent__icon_active {
  transform: rotate(-90deg);
}
</style>
