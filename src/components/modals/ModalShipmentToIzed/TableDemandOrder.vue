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
          v-for="(item, idx) in props.items"
          :key="item.id"
          children-attribute="children"
          class="table-demand-order__row"
          :item="item"
          :prefix="idx + 1"
        >
          <template
            #default="{ handleToggle, hasChildren, item, lvl, prefix, isOpen }"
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
              >{{ item.entityName }}</YTableTd
            >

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
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberCustomerOrder`"
            >
              {{ getDocumentNumberByType(item, 'shipment') }}
            </YTableTd>

            <!-- № Заказа склада (ЗС) -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberStockOrder`"
            >
              {{ getDocumentNumberByType(item, 'stock-order') }}
            </YTableTd>

            <!-- № ПЗ -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberProductionTask`"
            >
              {{ getDocumentNumberByType(item, 'production-task') }}
            </YTableTd>

            <!-- Заказы -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Orders`"
            >
              -
            </YTableTd>

            <!-- Требуемое время готовности -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-RequiredTime`"
            >
              {{ getLocalDateAndTime(item.needDate, false) }}
            </YTableTd>

            <!-- Кол-во на заказ -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-CountOnOrder`"
            >
              {{ item.quantity }}
            </YTableTd>

            <!-- Потребность на заказ -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-Demand`"
            >
              {{ item.countToNeeds || 0 }}
            </YTableTd>

            <!-- Дефицит на заказ -->
            <YTableTd
              v-number-colored
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-DeficitOnOrder`"
            >
              {{ item.deficitQuantity }}
            </YTableTd>
          </template>
        </TableParentRow>

        <Teleport to="body">
          <ModalDetal />
          <ModalProduct />
          <ModalCbed />
        </Teleport>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import {
  ITableDemandOrderItem,
  ITableDemandOrderProps
} from '@/components/modals/ModalShipmentToIzed/interface';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { PlanningOrderDocumentType } from '@pksep/zod-shared';

defineOptions({
  name: 'TableDemandOrder'
});

const props = withDefaults(defineProps<ITableDemandOrderProps>(), {
  dataTestid: 'TableDemandOrder',
  isLoading: false,
  loadingRowsCount: 1
});

const EMPTY_VALUE = '-';
const SKELETON_COLUMNS_COUNT = 12;
const IMAGE_SKELETON_COLUMN_INDEX = 4;

/**
 * Возвращает номер документа нужного типа из источника потребности.
 */
const getDocumentNumberByType = (
  item: ITableDemandOrderItem,
  documentType: PlanningOrderDocumentType
): string => {
  // Берем номер только если исходный документ совпадает с нужным типом.
  if (item.sourceDocument?.documentType !== documentType) return EMPTY_VALUE;

  // Показываем номер документа или прочерк, если API не прислал номер.
  return item.sourceDocument.numberOrder;
};
</script>

<style scoped>
th.table-demand-order__th {
  line-height: 100%;
}

.table-demand-order__th_number {
  width: 160px;
}

.table-demand-order__th_designation {
  width: 140px;
}

.table-demand-order__th_name {
  width: 200px;
}

.table-demand-order__th_image {
  width: 95px;
}

.table-demand-order__th_order-number,
.table-demand-order__th_orders {
  width: 110px;
}

.table-demand-order__th_required-time {
  width: 100px;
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
</style>
