<template>
  <MiniLoader v-if="state.loadingShipments" />
  <div
    v-else
    class="header-waybill"
    data-testid="ModalAddWaybill-WaybillDetails-WaybillHeader"
  >
    <div
      class="information__operation"
      :data-testid="`${props.dataTestid}-OperationInfo`"
    >
      <RowLabel :data-testid="`${props.dataTestid}-OperationName`">
        <template #title>Операция:</template>
        <template #default>
          <span class="link">{{ props.operation?.full_name || '-' }}</span>
        </template>
      </RowLabel>

      <RowLabel :data-testid="`${props.dataTestid}-OperationExecuter`">
        <template #title>{{ executerTitle }}:</template>
        <template #default>
          <span class="link">{{ executerName }}</span>
        </template>
      </RowLabel>

      <RowLabel :data-testid="`${props.dataTestid}-Ordered`">
        <template #title>Заказано:</template>
        <template #default>{{ ordered }}</template>
      </RowLabel>

      <RowLabel :data-testid="`${props.dataTestid}-OrderedByProductionTask`">
        <template #title>Заказано по ПЗ:</template>
        <template #default>{{ orderedByProductionTask }}</template>
      </RowLabel>
    </div>

    <div
      class="information__entity"
      data-testid="ModalAddWaybill-WaybillDetails-InfoBlock"
    >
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
            >
              Обозначение
            </YTableTh>
            <YTableTh data-testid="ModalAddWaybill-WaybillDetails-NameColumn">
              Наименование
            </YTableTh>
            <YTableTh
              data-testid="ModalAddWaybill-WaybillDetails-RequiredQuantityColumn"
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
import MiniLoader from '@/UI/MiniLoader.vue';
import { useProductionTaskStore } from '@/stores/production-task';
import TableNameCell from '@/UI/Table/TableNameCell.vue';
import RowLabel from '@/UI/Labels/RowLabel.vue';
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

const productionTaskStore = useProductionTaskStore();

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
  allKolvoLeftToDo: 0,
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

/**
 * Возвращает производственную позицию, уже загруженную родительской модалкой.
 */
const productionSource = computed(() => {
  // В один момент времени передается либо сборка, либо металлообработка.
  return props.metalloworkin || props.assemble || null;
});

/**
 * Возвращает необходимое количество по текущему заказу склада.
 */
const ordered = computed(() => {
  // Не допускаем отрицательного остатка после полного изготовления позиции.
  return Math.max(
    Number(productionSource.value?.kolvo_shipments || 0) -
      Number(productionSource.value?.kolvo_create || 0),
    0
  );
});

/**
 * Возвращает количество, заказанное по производственным заданиям.
 */
const orderedByProductionTask = computed(() => {
  // Поле уже входит в основную каталожную сущность производственной позиции.
  return Number(props.entity?.production_ordered || 0);
});

/**
 * Возвращает подпись типа исполнителя для текущего вида производства.
 */
const executerTitle = computed(() => {
  // Металлообработка назначается на оборудование, сборка — на исполнителя.
  return props.metalloworkin ? 'Оборудование' : 'Исполнитель';
});

/**
 * Возвращает имя назначенного исполнителя из уже загруженной операции.
 */
const executerName = computed(() => {
  // Сервер может вернуть как готовую подпись, так и связанную сущность.
  if (props.metalloworkin) {
    const executer =
      props.operation?.equipmentName ||
      props.operation?.equipment?.name ||
      props.operation?.equipments?.find(
        equipment => equipment.id === props.operation?.equipmentId
      )?.name;

    if (executer) return executer;

    try {
      // Старый контракт операции хранит требуемое оборудование JSON-строкой.
      const equipment = JSON.parse(props.operation?.eqList || '[]')?.[0];
      return equipment?.name || '-';
    } catch {
      // Некорректный устаревший список не должен ломать всю шапку.
      return '-';
    }
  }

  return props.operation?.userLogin || props.operation?.user?.login || '-';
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

/**
 * Открывает историю изменений текущей производственной сущности.
 */
const openHistory = (): void => {
  // Кнопка истории расположена в нижней панели родительской модалки.
  state.historyShow = true;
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
  if (!props.entity) {
    // Пустые входные данные не должны оставлять локальный loader активным.
    state.loadingShipments = false;
    return;
  }

  // Каталожная сущность и ее тип уже получены родительской модалкой.
  state.entityType = props.entityType;
  state.izd = props.entity;
  state.allKolvoLeftToDo = ordered.value;

  // Единственный отдельный запрос сохраняет прежний бизнес-расчет комплектации.
  const perecentCreated = Number(
    await productionTaskStore.fetchCalculatePercentByProductionTask({
      id: props.entity.id,
      productionType: props.entityType as any
    })
  );
  state.perecentCreated = perecentCreated >= 100 ? 100 : perecentCreated;
  state.loadingShipments = false;
});

defineExpose({
  openHistory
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
  display: grid;
  grid-template-columns: 501px minmax(520px, 1fr) 400px;
  align-items: start;
  gap: 15px;
}

.information__operation {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.information__operation :deep(.row-label) {
  gap: 5px;
  font-size: 18px;
  line-height: 24px;
}

.information__entity {
  min-width: 0;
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
