<template>
  <YTable class="table-demand-order" :data-testid="`${props.dataTestid}-Table`">
    <template #head>
      <YHeadTableRow
        class="table-demand-order__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-demand-order__th table-demand-order__th_number"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_designation"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_name"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_image"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          :data-testid="`${props.dataTestid}-HeadRow-NumberCustomerOrder`"
        >
          № Заказа покупателя (ЗП)
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          :data-testid="`${props.dataTestid}-HeadRow-NumberStockOrder`"
        >
          № Заказа склада (ЗС)
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          :data-testid="`${props.dataTestid}-HeadRow-NumberProductionTask`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_orders"
          :data-testid="`${props.dataTestid}-HeadRow-Orders`"
        >
          Заказы
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_required-time"
          :data-testid="`${props.dataTestid}-HeadRow-RequiredTime`"
        >
          <YTooltip
            class="table-demand-order__tooltip"
            hint="Требуемое время готовности текущей сущности"
            position="top-right"
            :data-testid="`${props.dataTestid}-HeadRow-RequiredTime-Tooltip`"
          >
            Требуемое время готовности текущей сущности
          </YTooltip>
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_count"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_demand"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_deficit"
          :data-testid="`${props.dataTestid}-HeadRow-DeficitOnOrder`"
        >
          Дефицит на заказ
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #body>
      <template v-if="props.isLoading">
        <YTableRow
          v-for="rowIdx in props.loadingRowsCount"
          :key="rowIdx"
          class="table-demand-order__row"
        >
          <YTableTd
            v-for="cellIdx in SKELETON_COLUMNS_COUNT"
            :key="cellIdx"
            class="table-demand-order__td"
          >
            <YSkeleton
              class="table-demand-order__skeleton"
              :class="{
                'table-demand-order__skeleton_image':
                  cellIdx === IMAGE_SKELETON_COLUMN_INDEX
              }"
            />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <TableParentRow
          v-for="(item, idx) in state.items"
          :key="item.id"
          children-attribute="children"
          class="table-demand-order__row"
          :item="item"
          :prefix="idx + 1"
        >
          <template
            #default="{
              handleToggle,
              hasChildren,
              item,
              lvl,
              prefix,
              isOpen,
              countOpenRowspanByChildren
            }"
          >
            <!-- № -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Number`"
              @click="handleToggle"
            >
              <div
                class="table-demand-order__number"
                :style="`padding-left:${(lvl - 1) * 8}px`"
              >
                <YIcon
                  class="table-demand-order__icon"
                  name="chevron-down"
                  :class="{
                    'table-demand-order__icon_active': isOpen,
                    'table-demand-order__icon_hidden': !hasChildren
                  }"
                />
                {{ prefix }}
              </div>
            </YTableTd>

            <!-- Обозначение -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Designation`"
              >{{ item.entityDesignation }}</YTableTd
            >

            <!-- Наименование -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
              @click="handleClickOnName(item)"
            >
              <TableNameCell>
                {{ item.entityName }}
              </TableNameCell>
            </YTableTd>

            <!-- Фото -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
            >
              <TableImage
                :ava-alt="item.entityName || ''"
                :ava-path="item.entityAvatar || ''"
              />
            </YTableTd>

            <!-- № Заказа покупателя (ЗП) -->
            <YTableTd
              class="table-demand-order__td center link"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberCustomerOrder`"
              @click="handleClickOnShipmentNumber(item)"
            >
              {{ item.sourceShipmentOrder?.numberOrder || '-' }}
            </YTableTd>

            <!-- № Заказа склада (ЗС) -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberStockOrder`"
              :style="{
                height:
                  (item.sourceStockOrder ? 1 : 0) +
                  (item.coverDocuments?.length || 0) +
                  'lh'
              }"
            >
              <div class="table-demand-order__stock-orders">
                <div
                  v-if="item.sourceStockOrder"
                  class="table-demand-order__stock-order link"
                >
                  {{ item.sourceStockOrder?.numberOrder || '-' }}
                </div>

                <template v-if="item.coverDocuments?.length">
                  <div
                    v-for="(order, idl) in item.coverDocuments"
                    :key="idl"
                    class="table-demand-order__stock-order link"
                  >
                    {{ order.numberOrder || '-' }}
                  </div>
                </template>
              </div>
            </YTableTd>

            <!-- № ПЗ -->
            <YTableTd
              class="table-demand-order__td center link"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberProductionTask`"
              @click="handleClickOnProductionOrderNumber(item)"
            >
              <div class="table-demand-order__production-tasks">
                <template
                  v-if="item.sourceDocument?.productionTaskDocuments?.length"
                >
                  <div
                    v-for="(task, idt) of item.sourceDocument
                      ?.productionTaskDocuments"
                    :key="idt"
                    class="table-demand-order__production-task link"
                  >
                    {{ task.documentId || '-' }}
                  </div>
                </template>

                <template v-if="item.coverDocuments?.length">
                  <template
                    v-for="(order, idl) of item.coverDocuments"
                    :key="idl"
                  >
                    <div
                      v-for="(task, idt) of order.productionTaskDocuments"
                      :key="idt"
                      class="table-demand-order__production-task link"
                    >
                      {{ task.documentId || '-' }}
                    </div>
                  </template>
                </template>
              </div>
            </YTableTd>

            <!-- Заказы -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Orders`"
            >
              <TableOrderCount :counter="getCounterObjectTable(item)" />
            </YTableTd>

            <!-- Требуемое время готовности -->
            <YTableTd
              v-if="lvl === 1"
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-RequiredTime`"
              :rowspan="countOpenRowspanByChildren"
            >
              {{ getLocalDateAndTime(item.needDate, true) }}
            </YTableTd>

            <!-- Кол-во на заказ -->
            <YTableTd
              v-if="lvl === 1"
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
              :rowspan="countOpenRowspanByChildren"
            >
              {{ item.countToNeeds || 0 }}
            </YTableTd>

            <!-- Потребность на заказ -->
            <YTableTd
              v-if="lvl === 1"
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
              :rowspan="countOpenRowspanByChildren"
            >
              {{ item.countToNeeds || 0 }}
            </YTableTd>

            <!-- Дефицит на заказ -->
            <YTableTd
              v-if="lvl === 1"
              v-number-colored
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
              :rowspan="countOpenRowspanByChildren"
            >
              {{ item.deficitQuantity }}
            </YTableTd>
          </template>
        </TableParentRow>

        <Teleport to="body">
          <ModalProduct
            :id="state.selectedId"
            :open="state.isShowProductModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalDetal
            :id="state.selectedId"
            :open="state.isShowDetalModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalCbed
            :id="state.selectedId"
            :open="state.isShowCbedModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalMaterialInformation
            :id="state.selectedId"
            :open="state.isShowMaterialInformationModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalShipments
            :id-shipments="state.selectedId"
            :open="state.isShowShipmentsModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalOneProductionTaskNew
            :id="state.selectedId"
            :open="state.isShowProducionModal"
            @unmount-close="unmountCloseModal"
          />
        </Teleport>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  ITableDemandOrderItem,
  ITableDemandOrderProps,
  ITableDemandOrderTransformItem
} from '@/components/modals/ModalShipmentToIzed/interface';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import { ITableOrderCountObject } from '@/UI/Table/interface';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableOrderCount from '@/UI/Table/TableOrderCount.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IzdType } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';

defineOptions({
  name: 'TableDemandOrder'
});

const props = withDefaults(defineProps<ITableDemandOrderProps>(), {
  dataTestid: 'TableDemandOrder',
  isLoading: false,
  loadingRowsCount: 1
});

const SKELETON_COLUMNS_COUNT = 12;
const IMAGE_SKELETON_COLUMN_INDEX = 4;

const state = reactive<{
  selectedId: number | null;
  isShowProductModal: boolean;
  isShowDetalModal: boolean;
  isShowCbedModal: boolean;
  isShowShipmentsModal: boolean;
  isShowStockOrderModal: boolean;
  isShowProducionModal: boolean;
  isShowMaterialInformationModal: boolean;
  items: ITableDemandOrderTransformItem[];
}>({
  selectedId: null,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowShipmentsModal: false,
  isShowStockOrderModal: false,
  isShowProducionModal: false,
  isShowMaterialInformationModal: false,
  items: []
});

const getProductionTaskNumber = (
  item: ITableDemandOrderItem
): string | number | null => {
  if (item?.sourceDocument?.documentType === 'stock-order') {
    return item.sourceDocument.productionTaskDocuments?.[0]?.documentId;
  }

  if (!item.coverDocuments.length) return null;
  for (const document of item.coverDocuments) {
    if (document.documentType !== 'stock-order') continue;

    return document.productionTaskDocuments?.[0]?.documentId;
  }

  return null;
};

const getCounterObjectTable = (
  item: ITableDemandOrderItem
): ITableOrderCountObject => {
  const counter: ITableOrderCountObject = {
    stockOrderCount: 0,
    productionTaskOrderCount: 0,
    shipmentOrderCount: 0
  };

  if (item.sourceDocument?.documentType === 'shipment') {
    counter.shipmentOrderCount = item.sourceDocument.remainingQuantity || 0;
  }

  if (item.sourceDocument?.documentType === 'stock-order') {
    counter.stockOrderCount = item.sourceDocument.remainingQuantity || 0;
  }

  if (!item.coverDocuments?.length) return counter;

  for (const document of item.coverDocuments) {
    if (document.documentType === 'stock-order')
      counter.stockOrderCount += document.remainingQuantity || 0;

    if (document.documentType === 'shipment')
      counter.shipmentOrderCount += document.remainingQuantity || 0;

    for (const productionTask of document.productionTaskDocuments) {
      counter.productionTaskOrderCount += productionTask.remainingQuantity || 0;
    }
  }

  return counter;
};

/**
 * Закрывает модальное окно сущности и сбрасывает выбранную строку.
 */
const unmountCloseModal = (): void => {
  // Скрываем модальное окно изделия.
  state.isShowProductModal = false;

  // Скрываем модальное окно детали.
  state.isShowDetalModal = false;

  // Скрываем модальное окно сборочной единицы.
  state.isShowCbedModal = false;

  // Скрываем модальное окно материала.
  state.isShowMaterialInformationModal = false;

  // Скрываем модальное окно отгрузки.
  state.isShowShipmentsModal = false;

  // Скрываем модальное окно заказа на склад.
  state.isShowStockOrderModal = false;

  // Скрываем модальное окно заказа на производство.
  state.isShowProducionModal = false;

  // Очищаем выбранный идентификатор сущности.
  state.selectedId = null;
};

/**
 * Открывает модальное окно сущности по клику на наименование строки.
 */
const handleClickOnName = (item: ITableDemandOrderItem): void => {
  // Запоминаем идентификатор сущности из строки потребности.
  state.selectedId = item.entityId;

  // Выбираем модальное окно по типу сущности.
  switch (item.entityType) {
    case IzdType.cbed:
      state.isShowCbedModal = true;
      break;
    case IzdType.detal:
      state.isShowDetalModal = true;
      break;
    case IzdType.product:
      state.isShowProductModal = true;
      break;
    case IzdType.material:
      state.isShowMaterialInformationModal = true;
      break;
  }
};

const handleClickOnShipmentNumber = (item: ITableDemandOrderItem): void => {
  if (item?.sourceDocument?.documentType !== 'shipment') return;

  state.selectedId = item?.sourceDocument?.documentId;
  state.isShowShipmentsModal = true;
};

const handleClickOnStockOrderNumber = (item: ITableDemandOrderItem): void => {
  if (item?.sourceDocument?.documentType === 'stock-order') {
    state.selectedId = item.sourceDocument.documentId;
    state.isShowStockOrderModal = true;
    return;
  }

  if (!item.coverDocuments?.length) return;

  for (const document of item.coverDocuments) {
    if (document.documentType === 'stock-order') {
      state.selectedId = document.documentId;
      state.isShowStockOrderModal = true;
      return;
    }
  }
};

const handleClickOnProductionOrderNumber = (
  item: ITableDemandOrderItem
): void => {
  if (item?.sourceDocument?.documentType === 'stock-order') {
    state.selectedId =
      item.sourceDocument.productionTaskDocuments?.[0]?.documentId;
    if (item.sourceDocument.productionTaskDocuments?.[0]?.documentId)
      state.isShowProducionModal = true;
    return;
  }
  if (!item.coverDocuments?.length) return;

  for (const document of item.coverDocuments) {
    state.selectedId = document.productionTaskDocuments?.[0]?.documentId;
    if (document.productionTaskDocuments?.[0]?.documentId)
      state.isShowProducionModal = true;
    return;
  }
};

const setItems = (items: ITableDemandOrderItem[]): void => {
  state.items = items.map(getTransformItem);
};

const getTransformItem = (
  item: ITableDemandOrderItem
): ITableDemandOrderTransformItem => {
  return {
    ...item,
    children: item.children.map(getTransformItem),
    sourceStockOrder:
      item?.sourceDocument?.documentType === 'stock-order'
        ? item.sourceDocument
        : null,
    sourceShipmentOrder:
      item?.sourceDocument?.documentType === 'shipment'
        ? item.sourceDocument
        : null
  };
};

watch(
  () => props.items,
  () => {
    setItems(props.items);
  },
  {
    immediate: true
  }
);
</script>

<style scoped>
th.table-demand-order__th {
  height: 66px;
  line-height: 100%;
}

.table-demand-order__th_number {
  width: 160px;
}

.table-demand-order__th_designation {
  width: 140px;
}

.table-demand-order__th_name {
  width: 300px;
}

.table-demand-order__th_image {
  width: 95px;
}

.table-demand-order__th_order-number {
  width: 100px;
}

.table-demand-order__th_orders {
  width: 123px;
}

.table-demand-order__th_required-time {
  width: 90px;
}

.table-demand-order__th_count,
.table-demand-order__th_demand,
.table-demand-order__th_deficit {
  width: 80px;
}

.table-demand-order__tooltip {
  display: -webkit-box;
  max-width: 100%;
  width: initial;
  hyphens: auto;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow-wrap: anywhere;
  overflow: hidden;
}

.table-demand-order__number {
  display: flex;
  gap: 5px;
  align-items: center;
}

.table-demand-order__icon {
  transition: transform 0.3s ease;
  transform: rotate(-90deg);
}

.table-demand-order__icon_active {
  transform: rotate(0deg);
}

.table-demand-order__icon_hidden {
  opacity: 0;
}

.table-demand-order__skeleton {
  width: 100%;
  height: 20px;
}

.table-demand-order__skeleton_image {
  width: 86px;
  height: 75px;
  margin: 0 auto;
}

.table-demand-order__td {
  position: relative;
}

.table-demand-order__production-tasks,
.table-demand-order__stock-orders {
  position: absolute;

  top: 0;
  left: 0;

  width: 100%;
  height: 100%;

  display: flex;
  flex-direction: column;
  justify-content: center;
}

.table-demand-order__production-task,
.table-demand-order__stock-order {
  flex: 1 1 0;
  display: flex;
  align-items: center;
  justify-content: center;

  border-bottom: 0.5px solid var(--border-color);
}

.table-demand-order__production-task:last-child,
.table-demand-order__stock-order:last-child {
  border-bottom: 0.5px solid transparent;
}
</style>
