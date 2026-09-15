<template>
  <div>
    <YButton
      size="small"
      type="outline"
      :data-testid="`${props.dataTestid}-ButtonHistory`"
      @click="state.historyShow = true"
      data-tour-id="Information-Button-IstoriyaIzmenenii-1"
      >История изменений</YButton
    >
  </div>
  <MiniLoader v-if="state.loadingShipments" />
  <div
    v-else
    class="header-waybill"
    data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
  >
    <div>
      <h3>Информация по {{ state.title }}</h3>

      <TableAssemblyOrders
        class="information__orders-table"
        :shipemnt-orders="state.shipments"
        :storage-orders="state.stockOrders"
        :total-shipment-count="state.shipmentsKolvo"
        :total-storage-count="state.allKolvo"
      />
    </div>

    <div data-testid="ModalAddWaybill-WaybillDetails-InfoBlock">
      <h3 data-testid="ModalAddWaybill-WaybillDetails-InfoHeading"></h3>

      <YTable data-testid="ModalAddWaybill-WaybillDetails-AssemblyTable">
        <template #colspan>
          <col style="width: 140px" />
          <col style="width: clamp(140px, 50vw, 180px)" />
          <col style="width: 100px" />
          <col style="width: 100px" />
        </template>
        <template #head>
          <YHeadTableRow
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableHeaderRow"
            style="height: 66px"
          >
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-DesignationColumn"
              data-tour-id="Information-Column-Oboznachenie-1"
            >
              Обозначение
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-NameColumn"
              data-tour-id="Information-Column-Naimenovanie-2"
            >
              Наименование
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
              data-tour-id="Information-Column-NeobhodimoeKolVoPoZakazuSklada-3"
            >
              <YTooltip
                class="information__tooltip"
                hint="Необходимое кол-во по заказу склада"
                position="top-center"
              >
                Необходимое кол-во по заказу склада
              </YTooltip>
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityColumn"
              data-tour-id="Information-Column-UrovenGotovnostiKKomplektaciiPoPz-4"
            >
              <YTooltip
                class="information__tooltip"
                hint="Уровень готовности к комплектации по ПЗ"
                position="top-center"
              >
                Уровень готовности к комплектации по ПЗ
              </YTooltip>
            </YTableTh>
          </YHeadTableRow>
        </template>
        <template #body>
          <YTableRow
            v-if="state.izd"
            data-testid="ModalAddWaybill-WaybillDetails-AssemblyTableRow"
          >
            <YTableTd
              data-testid="ModalAddWaybill-WaybillDetails-DesignationCell"
              style="height: 40px"
            >
              {{ state.izd?.designation || '-' }}
            </YTableTd>
            <!-- Обозначение -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(state.entityType)
              "
              class="link"
              data-testid="ModalAddWaybill-WaybillDetails-NameCell"
              @click="handleClickOnName(state.izd.id)"
            >
              <TableNameCell
                :discontinued="state.izd?.discontinued"
                :is-ordered-by-stock-order="isStorageOrder"
              >
                {{ state.izd?.name || '-' }}
              </TableNameCell>
            </YTableTd>
            <!-- Наименование -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityCell"
            >
              {{ state.allKolvoLeftToDo || '-' }}
            </YTableTd>
            <!-- Необходимое кол-во -->
            <YTableTd
              class="center"
              data-testid="ModalAddWaybill-WaybillDetails-CollectedQuantityCell"
            >
              <div class="center_block" style="gap: 10px">
                <YCircularProgress :percent="state.perecentCreated" />

                <div class="coming-table__percent">
                  {{ state.perecentCreated }}%
                </div>
              </div>
            </YTableTd>
            <!-- Скомплектовано -->
          </YTableRow>
        </template>
      </YTable>
    </div>

    <div
      v-if="state.izd?.documents?.length"
      class="information__slider"
      data-testid="ModalAddWaybill-MainImgContainer"
    >
      <h3 data-testid="ModalAddWaybilld-Title">Медиа</h3>
      <MediaSlider
        data-testid="ModalAddWaybilld-MediaSlider"
        :data="state.izd?.documents || []"
      />
    </div>
  </div>

  <ModalCbed
    v-if="state.entityType === ActionEntityTypes.cbed"
    :id="state.openEntityId"
    data-testid="TableCbed-Modal"
    :open="state.isShowCbedModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalDetal
    v-if="state.entityType === ActionEntityTypes.detal"
    :id="state.openEntityId"
    data-testid="TableDetal-Modal"
    :open="state.isShowDetalModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalProduct
    :id="state.openEntityId"
    data-testid="TableProduct-Modal"
    :open="state.isShowProductModal"
    @unmount-close="unmountCloseModal"
  />

  <ModalShipments
    :data-testid="`ModalShipmentsToIzed-ModalShipments${state.showedModalShipmentId}`"
    :id-shipments="state.showedModalShipmentId"
    :open="!!state.showedModalShipmentId"
    @unmount-close="state.showedModalShipmentId = null"
  />

  <ModalWorker
    :data-testid="`ModalShipmentsToIzed-ModalWorker${state.showedScladOrderId}`"
    :open="!!state.showedScladOrderId"
    :stock-order-id="state.showedScladOrderId"
    @unmount-close="state.showedScladOrderId = null"
  />

  <ModalHistoryAction
    :data-testid="`${props.dataTestid}-ModalHistoryAction`"
    :entity-id="state.izd?.id"
    :name="state.historyActionName"
    :open="state.historyShow"
    :type="state.entityType"
    @unmount-close="state.historyShow = false"
  />
</template>
<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, reactive } from 'vue';
import { IComplectationTableProps } from '@/components/Assembly/interfaces/interfaces';
import { ActionEntityTypes } from '@pksep/zod-shared';
import MediaSlider from '@/components/FileBase/MediaSlider.vue';
import { useTechProcess } from '@/stores/techprocess';
import MiniLoader from '@/UI/MiniLoader.vue';
import { useProductStore } from '@/stores/product';
import { useCbedStore } from '@/stores/cbed';
import { useDetalStore } from '@/stores/detal';
import { useProductionTaskStore } from '@/stores/production-task';
import useAssemblyOrders from '@/components/Assembly/extenstions/use-assembly-orders';
import TableAssemblyOrders from '@/components/Assembly/TableAssemblyOrders.vue';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';

const ModalDetal = defineAsyncComponent(
  () => import('@/components/BaseDetal/ModalDetal.vue')
);
const ModalCbed = defineAsyncComponent(
  () => import('@/components/CbEd/ModalCbed.vue')
);
const ModalProduct = defineAsyncComponent(
  () => import('@/components/BaseProduct/ModalProduct.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const ModalWorker = defineAsyncComponent(
  () => import('@/components/Sclad/ModalWorker.vue')
);
const ModalHistoryAction = defineAsyncComponent(
  () => import('@/components/Editor/ModalHistoryAction.vue')
);

const techProcessStore = useTechProcess();
const productStore = useProductStore();
const cbedStore = useCbedStore();
const detalStore = useDetalStore();
const productionTaskStore = useProductionTaskStore();
const { getShipmentOrder, getStorageOrder } = useAssemblyOrders();

const props = withDefaults(defineProps<IComplectationTableProps>(), {
  dataTestid: 'ComplectationTable-Container-Root'
});

const state = reactive({
  entityId: null,
  entityType: null,
  izd: null,
  openEntityId: null,
  isShowCbedModal: false,
  isShowDetalModal: false,
  isShowProductModal: false,
  shipmentsKolvo: 0,
  allKolvo: 0,
  allKolvoLeftToDo: 0,
  title: '',
  shipments: [],
  stockOrders: [],
  showedModalShipmentId: null,
  showedScladOrderId: null,
  loadingShipments: true,
  historyShow: false,
  perecentCreated: 0,
  historyActionName: computed(() => [
    {
      key: 'Тип обьекта:',
      value: getTypeObject(state.entityType)
    }
  ])
});

const isStorageOrder = computed(() => {
  let isStorage = false;
  if (props.metalloworkin && !props.metalloworkin?.shipment) {
    isStorage = true;
  }

  if (props.assemble && !props.assemble?.shipment) {
    isStorage = true;
  }

  return isStorage;
});

const unmountCloseModal = (): void => {
  state.isShowCbedModal = false;
  state.isShowDetalModal = false;
  state.isShowProductModal = false;
  state.openEntityId = null;
};

const handleClickOnName = (id: number): void => {
  if (!canViewCatalogEntity(state.entityType)) return;

  state.openEntityId = id;
  if (state.entityType === ActionEntityTypes.cbed) {
    state.isShowCbedModal = true;
  } else if (state.entityType === ActionEntityTypes.detal) {
    state.isShowDetalModal = true;
  } else if (state.entityType === ActionEntityTypes.product) {
    state.isShowProductModal = true;
  }
};

const getTypeObject = (is: string): string => {
  switch (is) {
    case ActionEntityTypes.product:
      return 'Продукт';
    case ActionEntityTypes.cbed:
      return 'Сборочная единица';
    case ActionEntityTypes.detal:
      return 'Деталь';
  }
};

onMounted(async () => {
  if (!props.entity) return;
  let result;

  if (props.techProcessId) {
    const techprocess = await techProcessStore.fetchTechProcess(
      props.techProcessId
    );
    if (techprocess.cbed) {
      state.entityType = ActionEntityTypes.cbed;
      state.izd = techprocess.cbed;
      state.title = 'сборочной единице';
    } else if (techprocess.product) {
      state.entityType = ActionEntityTypes.product;
      state.izd = techprocess.product;
      state.title = 'изделию';
    } else if (techprocess.detal) {
      state.entityType = ActionEntityTypes.detal;
      state.izd = techprocess.detal;
      state.title = 'детали';
    }
  }

  switch (props.entityType) {
    case ActionEntityTypes.detal:
      result = await detalStore.fetchGetShipmentsAndOrders(props.entity?.id);
      break;
    case ActionEntityTypes.product:
      result = await productStore.fetchIncludesProduct({
        id: props.entity?.id,
        includes: ['shipments', 'stock_orders_items']
      });
      break;
    case ActionEntityTypes.cbed:
      result = await cbedStore.fetchIncludesCbed({
        id: props.entity?.id,
        includes: ['shipments', 'stock_orders_items']
      });
      break;
  }

  if (result) {
    state.shipments = result.shipments.map(getShipmentOrder) || [];
    state.stockOrders = result.stock_orders_items.map(getStorageOrder) || [];

    state.shipmentsKolvo = result.shipments.reduce(
      (sum, shipment) => sum + shipment.kol,
      0
    );
    state.allKolvo = result.stock_orders_items.reduce(
      (sum, stockOrders) =>
        sum + stockOrders.count_shipments - stockOrders.count_create,
      0
    );

    const perecentCreated = Number(
      await productionTaskStore.fetchCalculatePercentByProductionTask({
        id: props.entity?.id,
        productionType: props.entityType as any
      })
    );
    state.perecentCreated = perecentCreated >= 100 ? 100 : perecentCreated;
  }

  state.allKolvoLeftToDo = state.allKolvo - (state.ass?.kolvo_create || 0);
  state.loadingShipments = false;
});
</script>
<style scoped>
h3 {
  margin: 0 0 15px 0;
}

.table-label {
  height: 50px;
  background-color: var(--surface-overlay) !important;
  color: var(--text-brand);
  font-size: 16px !important;
}

:deep(.accordion__summary h3) {
  color: var(--text-primary) !important;
  font-weight: 400 !important;
}

.header-waybill {
  display: flex;
  gap: 15px;
}

h3 {
  font-size: 18px;
  margin: 0 0 15px;
  height: 21px;
}

.th-blue {
  height: 40px;
  color: var(--text-brand);
  background-color: var(--surface-overlay) !important;
}

.table-td {
  word-break: break-word;
}

.information__orders-table {
  width: 495px;
  --table-assembly-orders-th-customer-width: 230px;
}

.information__slider {
  width: 400px;
  flex-shrink: 0;
}

.information__tooltip {
  width: 100%;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
