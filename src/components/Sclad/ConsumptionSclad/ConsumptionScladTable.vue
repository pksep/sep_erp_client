<template>
  <YTable
    ref="table"
    class="consumption-sclad-table"
    :data-testid="`${props.dataTestid}`"
    :is-error="props.isErrorFetch"
    @error-handler="unmountRefreshTable"
    @unmount-scroll="unmountScroll"
  >
    <template #colspan>
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number"
        :data-testid="`${props.dataTestid}-ColNumber`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_date"
        :data-testid="`${props.dataTestid}-ColDate`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_base"
        :data-testid="`${props.dataTestid}-ColBase`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_popover"
        :data-testid="`${props.dataTestid}-ColPopover`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_number-order"
        :data-testid="`${props.dataTestid}-ColNumberOrder`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_type"
        :data-testid="`${props.dataTestid}-ColType`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_name"
        :data-testid="`${props.dataTestid}-ColName`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_count"
        :data-testid="`${props.dataTestid}-ColCount`"
      />
      <col
        class="consumption-sclad-table__col consumption-sclad-table__col_customer"
        :data-testid="`${props.dataTestid}-ColCustomer`"
      />
    </template>

    <template #head>
      <YHeadTableRow
        class="consumption-sclad-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="consumption-sclad-table__th"
          colspan="3"
          data-tour-id="ConsumptionScladTable-Column-Nakladnye-1"
          :data-testid="`${props.dataTestid}-HeadRow-ThNumber`"
        >
          Накладные
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          colspan="6"
          data-tour-id="ConsumptionScladTable-Column-InformaciyaOZakaze-2"
          :data-testid="`${props.dataTestid}-HeadRow-ThPopover`"
        >
          Информация о заказе
        </YTableTh>
      </YHeadTableRow>

      <YHeadTableRow
        class="consumption-sclad-table__head-row consumption-sclad-table__head-row_second"
        :data-testid="`${props.dataTestid}-HeadRowSecond`"
      >
        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="number"
          data-tour-id="ConsumptionScladTable-Column-Element-3"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('number')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThNumber`"
        >
          №
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="date"
          data-tour-id="ConsumptionScladTable-Column-Data-4"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('date')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThDate`"
        >
          Дата
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="base"
          data-tour-id="ConsumptionScladTable-Column-Osnovanie-5"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('base')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThBase`"
        >
          Основание
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-tour-id="ConsumptionScladTable-Column-Stolbec6-6"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThPopover`"
        />

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="order"
          data-tour-id="ConsumptionScladTable-Column-Zakaza-7"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('order')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThNumberOrder`"
        >
          № заказа
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="type"
          data-tour-id="ConsumptionScladTable-Column-TipSuschnosti-8"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('type')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThType`"
        >
          Тип сущности
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="name"
          data-tour-id="ConsumptionScladTable-Column-Naimenovanie-9"
          :class="{
            'excel-export-column-selected': props.selectedColumns?.has('name')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="quantity"
          data-tour-id="ConsumptionScladTable-Column-KolVo-10"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('quantity')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThCount`"
        >
          Кол-во
        </YTableTh>

        <YTableTh
          class="consumption-sclad-table__th"
          data-excel-column="customer"
          data-tour-id="ConsumptionScladTable-Column-Zakazchik-11"
          :class="{
            'excel-export-column-selected':
              props.selectedColumns?.has('customer')
          }"
          :data-testid="`${props.dataTestid}-HeadRowSecond-ThCustomer`"
        >
          Заказчик
        </YTableTh>
      </YHeadTableRow>
    </template>

    <template #search>
      <YSearch
        v-model="state.searchValue"
        class="consumption-sclad-table__search"
        data-tour-id="ConsumptionScladTable-Filter-PoiskPoOboznacheniyuINaimenovaniyu-1"
        placeholder="Поиск по обозначению и наименованию"
        show-history
        :data-testid="`${props.dataTestid}-Search`"
        @choosed="unmountSearch"
        @enter="unmountSearch"
      />
    </template>

    <template #body>
      <template v-if="isLoading">
        <YTableRow
          v-for="l in 25"
          :key="l"
          class="consumption-sclad-table__row"
        >
          <YTableTd v-for="i in 9" :key="i" class="consumption-sclad-table__td">
            <YSkeleton class="consumption-sclad-table__skeleton" />
          </YTableTd>
        </YTableRow>
      </template>

      <template v-else>
        <template v-for="(order, idx) in state.orders" :key="order.id">
          <!-- Накладные -->
          <YTableRow
            class="consumption-sclad-table__row consumption-sclad-table__row_waybill"
            data-table-page-anchor="document"
            :data-table-page-row="order.id"
            :data-testid="`${props.dataTestid}-RowWaybill${order.id}`"
            @dblclick="handleDblClickWaybill(order)"
          >
            <!-- № -->
            <YTableTd
              class="consumption-sclad-table__td center"
              :data-testid="`${props.dataTestid}-RowWaybill${order.id}-TdNumber`"
              :rowspan="order.items.length + 1 || 1"
            >
              {{ (props.rowOffset ?? 0) + idx + 1 }}
            </YTableTd>

            <!-- Дата -->
            <YTableTd
              class="consumption-sclad-table__td"
              :data-testid="`${props.dataTestid}-RowWaybill${order.id}-TdDate`"
              :rowspan="order.items.length + 1 || 1"
            >
              {{ order.date }}
            </YTableTd>

            <!-- Основание -->
            <YTableTd
              class="consumption-sclad-table__td link"
              :data-testid="`${props.dataTestid}-RowWaybill${order.id}-TdBase`"
              :rowspan="order.items.length + 1 || 1"
              @click="handleClickBase(order?.baseId)"
              @dblclick.stop
            >
              {{ order.base }}
            </YTableTd>

            <!-- Даже без позиций накладная сохраняет полную строку сетки. -->
            <YTableTd
              v-if="!order.items.length"
              class="consumption-sclad-table__td center"
              colspan="6"
              :data-testid="`${props.dataTestid}-RowWaybill${order.id}-EmptyItems`"
            >
              —
            </YTableTd>
          </YTableRow>

          <!-- Информация о заказе -->
          <YTableRow
            v-for="(item, positionIndex) in order.items"
            :key="`${item.entityType}:${item.entityId}:${positionIndex}`"
            class="consumption-sclad-table__row consumption-sclad-table__row_item"
            :data-table-page-anchor="`${item.entityType}:${item.entityId}:${positionIndex}`"
            :data-table-page-row="order.id"
            :data-testid="`${props.dataTestid}-RowItem${item.entityId}`"
            @dblclick="handleDblClickItem(order.type, item)"
          >
            <!-- Действие: комплектация -->
            <YTableTd
              class="consumption-sclad-table__td"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdPopover`"
              @click.stop="
                togglePopover(`${item.entityId}-${order.id}`, $event)
              "
              @dblclick.stop
            >
              <div
                class="consumption-sclad-table__wrapper"
                :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdPopoverWrapper`"
              >
                <YPopover
                  class="consumption-sclad-table__popover"
                  tooltip="Комплектация"
                  :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdPopoverPopover`"
                  :is-show="
                    statePopover.popoverOpen[`${item.entityId}-${order.id}`]
                  "
                  :options="item.popover"
                  @click.stop="
                    togglePopover(`${item.entityId}-${order.id}`, $event)
                  "
                  @close="closePopover(`${item.entityId}-${order.id}`)"
                />
              </div>
            </YTableTd>

            <!-- № заказа -->
            <YTableTd
              class="consumption-sclad-table__td"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdNumberOrder`"
            >
              {{ item.numberOrder }}
            </YTableTd>

            <!-- Тип сущности -->
            <YTableTd
              class="consumption-sclad-table__td center"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdType`"
            >
              <div class="consumption-sclad-table__wrapper">
                <YBadges
                  class="consumption-sclad-table__badges"
                  type="contrast-blue"
                  disabled
                  :text="item.typeLabel"
                />
              </div>
            </YTableTd>

            <!-- Наименование -->
            <YTableTd
              v-permission-disabled="
                getCatalogEntityViewPermission(item.entityType)
              "
              class="consumption-sclad-table__td link"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdName`"
              @click="handleClickName(item.entityId, item.entityType)"
              @dblclick.stop
            >
              <TableNameCell
                :attention="item.attention"
                :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdNameName`"
                :description="item.description"
                :discontinued="item.discontinued"
              >
                {{ item.name }}
              </TableNameCell>
            </YTableTd>

            <!-- Кол-во -->
            <YTableTd
              class="consumption-sclad-table__td center"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdCount`"
            >
              {{ item.count }}
            </YTableTd>

            <!-- Заказчик -->
            <YTableTd
              class="consumption-sclad-table__td"
              :data-testid="`${props.dataTestid}-RowItem${item.entityId}-TdConsumator`"
            >
              {{ item.consumator }}
            </YTableTd>
          </YTableRow>
        </template>
      </template>

      <YTableRow v-if="isPaginating" class="consumption-sclad-table__row">
        <YTableTd v-for="i in 9" :key="i" class="consumption-sclad-table__td">
          <YSkeleton class="consumption-sclad-table__skeleton" />
        </YTableTd>
      </YTableRow>

      <Teleport v-if="!props.forPrint" to="body">
        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalDetal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalCbed`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />

        <ModalEquipment
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalEquipment`"
          :open="state.isShowEquipment"
          @unmount="unmountCloseModal"
        />

        <ModalInventary
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalInventary`"
          :open="state.isShowInventary"
          @unmount="unmountCloseModal"
        />

        <ModalMaterialInformation
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalMaterialInformation`"
          :open="state.isShowMaterial"
          @close="unmountCloseModal"
        />

        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalProduct`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalInstrumentInformation
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-ModalInstrumentInformation`"
          :open="state.isShowInstrument"
          @unmount="unmountCloseModal"
        />

        <ModalOpenFile
          :data-testid="`${props.dataTestid}-ModalOpenFile`"
          :open="state.isShowDocument"
          :parametrs="state.documentParametrs"
          @unmount-close="unmountCloseModal"
        />

        <ModalUpComing
          :data-testid="`${props.dataTestid}-ModalUpComing`"
          :open="state.isShowWaybill"
          :waybill-id="state.selectedWaybill"
          @unmount-close="unmountCloseModal"
          @unmount-save="unmountSaveWaybill"
        />

        <ModalShipments
          :data-testid="`${props.dataTestid}-ModalShipments`"
          :id-shipments="state?.selectedShipmentId"
          :open="state.isShowShipmentModal"
          @unmount-close="unmountCloseModal"
        />

        <ModalShComlitUpdate
          :complit-id="state.selectedShComplitId"
          :data-testid="`${props.dataTestid}-ModalShComlitUpdate`"
          :open="state.isShowShComplit"
          @unmount-close="unmountCloseModal"
        />

        <ModalExpendituresComplect
          :data-testid="`${props.dataTestid}-ModalExpendituresComplect`"
          :entity-id="state.selectedId"
          :entity-type="state.selectedType"
          :open="state.isShowComplectation"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import usePopover from '@/extensions/popover/use-popover';
import {
  IConsumptionItem,
  IConsumptionOrder,
  IConsumptionScladTableEmit,
  IConsumptionScladTableProps,
  IConsumptionTableOrder
} from '@/views/Sclad/ConsumptionSclad/interfaces/interface';
import {
  ExpenditureTypeEnum,
  ModelWaybill,
  PositionItemType
} from '@pksep/zod-shared';
import { random } from 'lodash';
import { Table } from '@pksep/yui';
import {
  defineAsyncComponent,
  onMounted,
  reactive,
  useTemplateRef,
  watch
} from 'vue';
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
const ModalEquipment = defineAsyncComponent(
  () => import('@/components/Equipment/ModalInformation.vue')
);
const ModalInventary = defineAsyncComponent(
  () => import('@/components/Inventary/ModalInformation.vue')
);
const ModalMaterialInformation = defineAsyncComponent(
  () => import('@/components/Materials/ModalMaterialInformation.vue')
);
const ModalInstrumentInformation = defineAsyncComponent(
  () => import('@/components/Instrument/ModalInstrumentInformation.vue')
);
const ModalOpenFile = defineAsyncComponent(
  () => import('@/components/FileBase/ModalOpenFile.vue')
);
const ModalUpComing = defineAsyncComponent(
  () => import('@/components/Sclad/ComingToSclad/ModalUpComing.vue')
);
const ModalShipments = defineAsyncComponent(
  () => import('@/components/IssueShipment/ModalShipments.vue')
);
const ModalShComlitUpdate = defineAsyncComponent(
  () => import('@/components/Sclad/IssueToPull/ModalShComlitUpdate.vue')
);
const ModalExpendituresComplect = defineAsyncComponent(
  () =>
    import('@/components/Sclad/ConsumptionSclad/ModalExpendituresComplect.vue')
);

defineOptions({
  name: 'ConsumptionScladTable'
});

const { closePopover, state: statePopover, togglePopover } = usePopover();

const props = withDefaults(defineProps<IConsumptionScladTableProps>(), {
  isErrorFetch: false
});
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const emit = defineEmits<IConsumptionScladTableEmit>();

/**
 * Запрашивает повторную загрузку расходов у родительского экрана.
 */
const unmountRefreshTable = (): void => {
  // Родитель повторяет запрос с текущими фильтрами и страницей.
  emit('unmount-refresh');
};

const state = reactive<{
  orders: IConsumptionTableOrder[];
  isShowDetal: boolean;
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowEquipment: boolean;
  isShowInventary: boolean;
  isShowInstrument: boolean;
  isShowMaterial: boolean;
  isShowDocument: boolean;
  isShowWaybill: boolean;
  isShowShComplit: boolean;
  isShowShipmentModal: boolean;
  isShowComplectation: boolean;
  keyModal: number | null;
  selectedId: number | null;
  selectedWaybill: number | null;
  selectedExpenditureId: number | null;
  selectedShComplitId: number | null;
  selectedShipmentId: number | null;
  selectedType: PositionItemType | null;
  searchValue: string;
  documentParametrs: { id: number } | null;
}>({
  orders: [],
  isShowMaterial: false,
  isShowCbed: false,
  isShowDetal: false,
  isShowEquipment: false,
  isShowInstrument: false,
  isShowInventary: false,
  isShowDocument: false,
  isShowProduct: false,
  isShowWaybill: false,
  isShowShComplit: false,
  isShowShipmentModal: false,
  isShowComplectation: false,
  selectedId: null,
  selectedWaybill: null,
  selectedExpenditureId: null,
  selectedShComplitId: null,
  selectedShipmentId: null,
  selectedType: null,
  documentParametrs: null,
  searchValue: props.searchValue || '',
  keyModal: null
});

const table = useTemplateRef<InstanceType<typeof Table>>('table');

/**
 * Закрывает модальные окна
 */
const unmountCloseModal = (): void => {
  state.isShowMaterial = false;
  state.isShowCbed = false;
  state.isShowDocument = false;
  state.isShowDetal = false;
  state.isShowEquipment = false;
  state.isShowInventary = false;
  state.isShowInstrument = false;
  state.isShowProduct = false;
  state.isShowWaybill = false;
  state.isShowShComplit = false;
  state.isShowShipmentModal = false;
  state.isShowComplectation = false;
  state.documentParametrs = null;
  state.selectedId = null;
  state.selectedWaybill = null;
  state.selectedShComplitId = null;
  state.selectedExpenditureId = null;
  state.selectedShipmentId = null;
  state.selectedType = null;
  state.keyModal = null;
};

const unmountScroll = (event: Event): void => emit('unmount-scroll', event);

const unmountSaveWaybill = (waybill: ModelWaybill): void => {
  if (state.selectedExpenditureId && state.selectedWaybill)
    emit('unmount-save-waybill', {
      expenditure: state.selectedExpenditureId,
      waybill
    });
};

const unmountSearch = (value: string): void => emit('unmount-search', value);

watch(
  () => props.orders,
  () => {
    table.value.scrollToTop();
    init();
  },
  {
    deep: true
  }
);

/**
 * Обрабатывает открытие модального окна с основанием
 * @param id
 */
const handleClickBase = (id?: number): void => {
  if (id) {
    state.documentParametrs = {
      id
    };
    state.isShowDocument = true;
  }
};

const handleClickName = (id: number, type: PositionItemType): void => {
  if (!canViewCatalogEntity(type)) return;

  state.selectedId = id;
  switch (type) {
    case PositionItemType.cbed:
      state.isShowCbed = true;
      break;

    case PositionItemType.detal:
      state.isShowDetal = true;
      break;

    case PositionItemType.equipment:
      state.isShowEquipment = true;
      break;

    case PositionItemType.inventary:
      state.isShowInventary = true;
      break;

    case PositionItemType.material:
      state.isShowMaterial = true;
      break;

    case PositionItemType.product:
      state.isShowProduct = true;
      break;

    case PositionItemType.instrument:
      state.isShowInstrument = true;
      break;

    default:
      break;
  }
};

const handleDblClickWaybill = (order: IConsumptionOrder): void => {
  state.selectedExpenditureId = order.id;

  switch (order.type) {
    case ExpenditureTypeEnum.waybill:
      state.selectedWaybill = order.orderId;
      state.isShowWaybill = true;
      break;

    case ExpenditureTypeEnum.shipment:
      state.selectedShComplitId = order.orderId;
      state.keyModal = random(1, 999);
      state.isShowShComplit = true;
      break;
  }
};

const handleDblClickItem = (
  type: ExpenditureTypeEnum,
  item: IConsumptionItem
): void => {
  if (type === ExpenditureTypeEnum.shipment) {
    state.selectedShipmentId = item.shipmentsId;
    if (state.selectedShipmentId) state.isShowShipmentModal = true;
  }
};

const init = (): void => {
  state.orders = getTableOrders(props.orders);
};

const getTableOrders = (
  orders: IConsumptionOrder[]
): IConsumptionTableOrder[] =>
  orders.map(order => {
    const items = order.items.map<
      IConsumptionItem & { popover: { value: string; function: () => void }[] }
    >(item => ({
      ...item,
      popover: [
        {
          value: 'Комплектация',
          function: () => {
            state.selectedId = item.entityId;
            state.selectedType = item.entityType;
            state.isShowComplectation = true;
          }
        }
      ]
    }));

    return {
      ...order,
      items
    };
  });

onMounted(() => {
  init();
});
</script>

<style scoped>
.consumption-sclad-table__head-row {
  --th-vertical-padding: 8px;
  --th-horizontal-padding: 8px;
}

.consumption-sclad-table__head-row_second {
  color: var(--text-primary);
}

tr.consumption-sclad-table__row {
  /* Изменение ширины не анимируем отдельно от неподвижной шапки. */
  transition: background-color 0.2s ease;
}

.consumption-sclad-table__col_number {
  width: 45px;
}

.consumption-sclad-table__col_date,
.consumption-sclad-table__col_type,
.consumption-sclad-table__col_count {
  width: 115px;
}

.consumption-sclad-table__col_base {
  width: 350px;
}

.consumption-sclad-table__col_popover {
  width: 28px;
}

.consumption-sclad-table__col_number-order {
  width: 125px;
}

.consumption-sclad-table__col_name {
  width: 500px;
}

.consumption-sclad-table__col_customer {
  width: 200px;
}

.consumption-sclad-table__search {
  max-width: 655px;
}

.consumption-sclad-table__td {
  height: 40px;
}

.consumption-sclad-table__row:nth-child(2) .consumption-sclad-table__td {
  border-top: 0.5px solid transparent;
}

.consumption-sclad-table__row_waybill .consumption-sclad-table__td:last-child {
  border-right: 0.5px solid var(--border-table);
}

.consumption-sclad-table__row_waybill .consumption-sclad-table__td,
.consumption-sclad-table__row_item:not(
    :has(+ .consumption-sclad-table__row_item)
  )
  .consumption-sclad-table__td {
  border-bottom: 0.5px solid var(--border-table);
}

.consumption-sclad-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.consumption-sclad-table__wrapper {
  display: flex;
  justify-content: center;
}

.consumtion-sclad-table__name-wrapper {
  display: flex;
  gap: 5px;
  justify-content: space-between;
  align-items: flex-start;
}

.consumtion-sclad-table__icons {
  display: flex;
}

.consumption-sclad-table__skeleton {
  min-height: 1lh;
}
.excel-export-column-selected {
  background-color: var(--table-surface-accent) !important;
}
</style>
