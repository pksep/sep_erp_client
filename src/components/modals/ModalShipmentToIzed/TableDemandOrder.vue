<template>
  <YTable
    class="table-demand-order"
    :data-testid="`${props.dataTestid}-Table`"
    :is-error="props.isFetchError"
    @error-handler="emit('error-handler')"
  >
    <template #head>
      <YHeadTableRow
        class="table-demand-order__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="table-demand-order__th table-demand-order__th_number"
          data-tour-id="TableDemandOrder-Column-Element-1"
          :data-testid="`${props.dataTestid}-HeadRow-Number`"
        >
          №
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_designation"
          data-tour-id="TableDemandOrder-Column-Oboznachenie-2"
          :data-testid="`${props.dataTestid}-HeadRow-Designation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_name"
          data-tour-id="TableDemandOrder-Column-Naimenovanie-3"
          :data-testid="`${props.dataTestid}-HeadRow-Name`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_image"
          data-tour-id="TableDemandOrder-Column-Foto-4"
          :data-testid="`${props.dataTestid}-HeadRow-Image`"
        >
          Фото
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          data-tour-id="TableDemandOrder-Column-ZakazaPokupatelyaZp-5"
          :data-testid="`${props.dataTestid}-HeadRow-NumberCustomerOrder`"
        >
          № Заказа покупателя (ЗП)
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          data-tour-id="TableDemandOrder-Column-ZakazaSkladaZs-6"
          :data-testid="`${props.dataTestid}-HeadRow-NumberStockOrder`"
        >
          № Заказа склада (ЗС)
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_order-number"
          data-tour-id="TableDemandOrder-Column-Pz-7"
          :data-testid="`${props.dataTestid}-HeadRow-NumberProductionTask`"
        >
          № ПЗ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_orders"
          data-tour-id="TableDemandOrder-Column-Zakazy-8"
          :data-testid="`${props.dataTestid}-HeadRow-Orders`"
        >
          Заказы
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_required-time"
          data-tour-id="TableDemandOrder-Column-TrebuemoeVremyaGotovnostiTekuscheiSuschnosti-9"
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
          data-tour-id="TableDemandOrder-Column-KolVoNaZakaz-10"
          :data-testid="`${props.dataTestid}-HeadRow-CountOnOrder`"
        >
          Кол-во на заказ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_demand"
          data-tour-id="TableDemandOrder-Column-PotrebNostNaZakaz-11"
          :data-testid="`${props.dataTestid}-HeadRow-Demand`"
        >
          Потреб-ность на заказ
        </YTableTh>

        <YTableTh
          class="table-demand-order__th table-demand-order__th_deficit"
          data-tour-id="TableDemandOrder-Column-DeficitNaZakaz-12"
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
          :children-row-class="[
            item.deficitQuantity === 0 ? 'table-demand-order__row_finished' : ''
          ]"
          :class="{
            'table-demand-order__row_finished': item.deficitQuantity === 0
          }"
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
                v-if="props.targetEntityType !== IzdType.product"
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

              <div v-else class="center">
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
              v-permission-disabled="
                getCatalogEntityViewPermission(item.entityType)
              "
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Name`"
              @click="handleClickOnName(item)"
            >
              <TableNameCell
                :attention="item.entityAttention"
                :description="item.entityDescription"
                :discontinued="item.entityDiscontinued"
                :operations="item.operationsCount"
                @unmount-click-operation="
                  handleClickOnOperationCount(
                    item.assembleId || item.metalloworkingId,
                    item.entityType
                  )
                "
              >
                <template #default>
                  {{ item.entityName }}
                </template>

                <template v-if="item.isRelative" #icons>
                  <ParentIcon @click.stop />
                </template>
              </TableNameCell>
            </YTableTd>

            <!-- Фото -->
            <YTableTd
              class="table-demand-order__td table-demand-order__td_image"
              :data-testid="`${props.dataTestid}-Row${item.id}-Image`"
            >
              <TableImage
                class="table-demand-order__image"
                :ava-alt="item.entityName || ''"
                :ava-path="item.entityAvatar || ''"
              />
            </YTableTd>

            <!-- № Заказа покупателя (ЗП) -->
            <YTableTd
              class="table-demand-order__td center"
              :class="{
                link: item.sourceShipmentOrder?.numberOrder
              }"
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
                <template v-if="item.stockOrders?.length">
                  <div
                    v-for="(order, idl) in item.stockOrders"
                    :key="idl"
                    class="table-demand-order__stock-order"
                    @click="handleClickOnStockOrderNumber(order)"
                  >
                    {{ order.numberOrder || '-' }}
                  </div>
                </template>

                <template v-else> - </template>
              </div>
            </YTableTd>

            <!-- № ПЗ -->
            <YTableTd
              class="table-demand-order__td center"
              :data-testid="`${props.dataTestid}-Row${item.id}-NumberProductionTask`"
              :style="{
                height: (+item.productionTasks?.length || 1) + 0.5 + 'lh'
              }"
            >
              <div class="table-demand-order__production-tasks">
                <template v-if="item.productionTasks.length">
                  <div
                    v-for="(task, idt) of item.productionTasks"
                    :key="idt"
                    v-permission-disabled="PRODUCTION_TASKS_VIEW_PERMISSION"
                    class="table-demand-order__production-task link"
                    @click="handleClickOnProductionOrderNumber(task, item)"
                  >
                    <ProductionTaskNumber
                      :production-task-id="task.documentId"
                    />
                  </div>
                </template>

                <template v-else> - </template>
              </div>
            </YTableTd>

            <!-- Заказы -->
            <YTableTd
              class="table-demand-order__td"
              :data-testid="`${props.dataTestid}-Row${item.id}-Orders`"
            >
              <TableOrderCount
                :counter="getCounterObjectTable(item)"
                :type="item.entityType"
              />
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
            :parent-highlight-entities="state.parentHighlightEntities"
            @unmount-close="unmountCloseModal"
          />

          <ModalOperationPath
            :assemble-id="state.selectedId"
            :open="state.isShowOperationPathModal"
            @unmount-close="unmountCloseModal"
          />

          <ModalOperationPathMetaloworking
            :metaloworking-id="state.selectedId"
            :open="state.isShowOperationPathMetalloworkingModal"
            @unmount-close="unmountCloseModal"
          />
        </Teleport>
      </template>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ProductionTaskNumber from '@/components/ProductionTask/ProductionTaskNumber.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import ModalShipments from '@/components/IssueShipment/ModalShipments.vue';
import ModalMaterialInformation from '@/components/Materials/ModalMaterialInformation.vue';
import {
  ITableDemandOrderEmit,
  ITableDemandOrderItem,
  ITableDemandOrderProps,
  ITableDemandOrderTransformItem
} from '@/components/modals/ModalShipmentToIzed/interface';
import ModalOneProductionTaskNew from '@/components/Production/ModalOneProductionTaskNew.vue';
import type { IProductionTaskHighlightEntity } from '@/components/Production/interface/parent-highlight';
import ParentIcon from '@/UI/Icons/ParentIcon.vue';
import { ITableOrderCountObject } from '@/UI/Table/interface';
import TableParentRow from '@/UI/Table/Row/TableParentRow.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import TableOrderCount from '@/UI/Table/TableOrderCount.vue';
import TableImage from '@/UI/TableImage.vue';
import { getLocalDateAndTime } from '@/utils/date/date-to-locale';
import { IzdType, PlanningOrderDocument } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { PRODUCTION_TASKS_VIEW_PERMISSION } from '@/utils/permissions/permission-policies';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import ModalOperationPath from '@/components/Assembly/ModalOperationPath.vue';
import ModalOperationPathMetaloworking from '@/components/Metalloworking/ModalOperationPathMetaloworking.vue';
import { showMessage } from '@/utils';

defineOptions({
  name: 'TableDemandOrder'
});

const props = withDefaults(defineProps<ITableDemandOrderProps>(), {
  dataTestid: 'TableDemandOrder',
  isLoading: false,
  isFetchError: false,
  loadingRowsCount: 1
});

const emit = defineEmits<ITableDemandOrderEmit>();
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();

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
  parentHighlightEntities: IProductionTaskHighlightEntity[];
  isShowMaterialInformationModal: boolean;
  isShowOperationPathModal: boolean;
  isShowOperationPathMetalloworkingModal: boolean;
  items: ITableDemandOrderTransformItem[];
}>({
  selectedId: null,
  isShowProductModal: false,
  isShowDetalModal: false,
  isShowCbedModal: false,
  isShowShipmentsModal: false,
  isShowStockOrderModal: false,
  isShowProducionModal: false,
  parentHighlightEntities: [],
  isShowMaterialInformationModal: false,
  isShowOperationPathModal: false,
  isShowOperationPathMetalloworkingModal: false,
  items: []
});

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

  if (item.sourceDocument?.productionTaskDocuments?.length) {
    for (const productionTask of item.sourceDocument.productionTaskDocuments) {
      counter.productionTaskOrderCount += productionTask.remainingQuantity || 0;
    }
  }

  if (!item.coverDocuments?.length) return counter;

  for (const document of item.coverDocuments) {
    if (document.documentType === 'stock-order')
      counter.stockOrderCount += document.remainingQuantity || 0;

    if (document.documentType === 'shipment')
      counter.shipmentOrderCount += document.remainingQuantity || 0;

    if (document.productionTaskDocuments)
      for (const productionTask of document.productionTaskDocuments) {
        counter.productionTaskOrderCount +=
          productionTask.remainingQuantity || 0;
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
  state.parentHighlightEntities = [];

  // Скрываем модальное окно пути сборки.
  state.isShowOperationPathModal = false;

  // Скрываем модальное окно пути металлообработки.
  state.isShowOperationPathMetalloworkingModal = false;

  // Очищаем выбранный идентификатор сущности.
  state.selectedId = null;
};

/**
 * Открывает модальное окно сущности по клику на наименование строки.
 */
const handleClickOnName = (item: ITableDemandOrderItem): void => {
  // Не открываем краткую информацию без права просмотра соответствующей базы.
  if (!canViewCatalogEntity(item.entityType)) return;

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

const handleClickOnStockOrderNumber = (item: PlanningOrderDocument): void => {
  state.selectedId = item.documentId;
  state.isShowStockOrderModal = true;
};

/** Выделяет родителей при переходе по ПЗ родительской строки потребности. */
const handleClickOnProductionOrderNumber = (
  productionTask: PlanningOrderDocument,
  item: ITableDemandOrderItem
): void => {
  const source = props.parentHighlightSource;
  // ПЗ самого ребёнка открывается без выделения, даже если содержит его родителей.
  state.parentHighlightEntities =
    source &&
    (item.entityId !== source.entityId || item.entityType !== source.entityType)
      ? [{ entityId: item.entityId, entityType: item.entityType }]
      : [];
  state.selectedId = productionTask.documentId;
  state.isShowProducionModal = true;
};

const setItems = (items: ITableDemandOrderItem[]): void => {
  state.items = items.map(getTransformItem);
};

const getTransformItem = (
  item: ITableDemandOrderItem
): ITableDemandOrderTransformItem => {
  const stockOrdersMap: Map<number, PlanningOrderDocument> = new Map();
  const productionTasksMap: Map<number, PlanningOrderDocument> = new Map();

  // Добавляем заказы на склад в массив
  if (item?.sourceDocument?.documentType === 'stock-order') {
    stockOrdersMap.set(item.sourceDocument.documentId, item.sourceDocument);
  }

  // Проверяемя дополнительные прикрепления
  if (item.coverDocuments?.length) {
    for (const element of item.coverDocuments) {
      // Если в дополнителем прикрепления есть производственные задания,
      // то добавляем в массив
      if (element.productionTaskDocuments?.length) {
        for (const productionTask of element.productionTaskDocuments) {
          productionTasksMap.set(productionTask.documentId, productionTask);
        }
      }

      if (element.documentType !== 'stock-order') continue;
      // Добавляем заказ на склад в массив
      stockOrdersMap.set(element.documentId, element);
    }
  }

  // Добавляем из основного документа производственные задания
  if (
    item.sourceDocument &&
    item.sourceDocument.productionTaskDocuments?.length
  ) {
    for (const element of item.sourceDocument.productionTaskDocuments) {
      productionTasksMap.set(element.documentId, element);
    }
  }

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
        : null,
    stockOrders: Array.from(stockOrdersMap.values()),
    productionTasks: Array.from(productionTasksMap.values())
  };
};

const handleClickOnOperationCount = (id?: number, type?: IzdType): void => {
  if (!id || !type) return showMessage('', 'Нет производственного пути', 'w');

  state.selectedId = id;
  if (type === IzdType.detal) {
    state.isShowOperationPathMetalloworkingModal = true;
  } else {
    state.isShowOperationPathModal = true;
  }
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

.table-demand-order__image,
.table-demand-order__skeleton_image {
  width: 86px;
  height: 75px;
  margin: 0 auto;
}

.table-demand-order__td_image {
  height: 96px;
}

.table-demand-order__td {
  position: relative;
}

.table-demand-order .table-demand-order__row_finished .table-demand-order__td {
  background-color: var(--action-disabled-bg);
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

  border-bottom: 0.5px solid var(--border-table);
}

.table-demand-order__production-task:last-child,
.table-demand-order__stock-order:last-child {
  border-bottom: 0.5px solid transparent;
}
</style>
