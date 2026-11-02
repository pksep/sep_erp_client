<template>
  <YTable
    class="stock-choosed-order-supply-table"
    :data-testid="`${props.dataTestid}`"
  >
    <template #head>
      <YHeadTableRow
        class="stock-choosed-order-supply-table__head-row"
        :data-testid="`${props.dataTestid}-HeadRow`"
      >
        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_designation"
          data-tour-id="StockChoosedOrderSupplyTable-Column-Oboznachenie-1"
          :data-testid="`${props.dataTestid}-HeadRow-ThDesignation`"
        >
          Обозначение
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_name"
          data-tour-id="StockChoosedOrderSupplyTable-Column-Naimenovanie-2"
          :data-testid="`${props.dataTestid}-HeadRow-ThName`"
        >
          Наименование
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_date"
          data-tour-id="StockChoosedOrderSupplyTable-Column-WarehouseReadinessDate"
          :data-testid="`${props.dataTestid}-HeadRow-ThWarehouseReadinessDate`"
        >
          Дата требуемой готовности склада
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_count-by-ordere-company"
          data-tour-id="StockChoosedOrderSupplyTable-Column-KolVoPoZakazamPokupatelya-3"
          :data-testid="`${props.dataTestid}-HeadRow-ThCountByOrderCompany`"
        >
          Кол-во по заказам покупателя
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_recommendation"
          data-tour-id="StockChoosedOrderSupplyTable-Column-RekomendaciyaKZakazu-4"
          :data-testid="`${props.dataTestid}-HeadRow-ThRecommendation`"
        >
          Рекомендация к заказу
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_quantity"
          data-tour-id="StockChoosedOrderSupplyTable-Column-SvoeKolVo-5"
          :data-testid="`${props.dataTestid}-HeadRow-ThQuantity`"
        >
          Свое кол-во
        </YTableTh>

        <YTableTh
          class="stock-choosed-order-supply-table__th stock-choosed-order-supply-table__th_delete"
          data-tour-id="StockChoosedOrderSupplyTable-Column-Stolbec6-6"
          :data-testid="`${props.dataTestid}-HeadRow-ThDelete`"
        />
      </YHeadTableRow>
    </template>

    <template #body>
      <YTableRow
        v-for="item in state.items"
        :key="item.id"
        class="stock-choosed-order-supply-table__row"
        :data-testid="`${props.dataTestid}-Row${item.id}`"
      >
        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdDesignation`"
        >
          {{ item.designation }}
        </YTableTd>

        <YTableTd
          v-permission-disabled="getCatalogEntityViewPermission(props.type)"
          class="stock-choosed-order-supply-table__td link"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdName`"
          @click="handleClickName(item.id)"
        >
          {{ item.name }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdWarehouseReadinessDate`"
        >
          <ProductionReadinessCalendar
            is-select-time
            :set-date="item.requiredDate"
            @change="value => handleChangePositionDate(value, item)"
          />
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdCountByOrderCompany`"
        >
          {{ item.orderedFromCompany }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td center"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdRecommendation`"
        >
          {{ item.minRemeining * 3 + item.orderedFromCompany }}
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdQuantity`"
        >
          <YInputNumber
            v-model="item.myQuantity"
            class="stock-choosed-order-supply-table__input minor"
            size="small"
            is-integer
            :data-testid="`${props.dataTestid}-Row${item.id}-TdQuantity-InputNumber`"
            @update:modelValue="handleChangeItem(item.id)"
          />
        </YTableTd>

        <YTableTd
          class="stock-choosed-order-supply-table__td"
          :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete`"
          @click="handleClickDelete(item.id)"
        >
          <div
            class="stock-choosed-order-supply-table__wrapper"
            :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete-Wrapper`"
          >
            <YIcon
              class="stock-choosed-order-supply-table__icon"
              height="24"
              name="trash-small"
              width="24"
              :data-testid="`${props.dataTestid}-Row${item.id}-TdDelete-Wrapper-Icon`"
            />
          </div>
        </YTableTd>
      </YTableRow>

      <Teleport to="body">
        <ModalProduct
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Product`"
          :open="state.isShowProduct"
          @unmount-close="unmountCloseModal"
        />

        <ModalCbed
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Cbed`"
          :open="state.isShowCbed"
          @unmount-close="unmountCloseModal"
        />

        <ModalDetal
          :id="state.selectedId"
          :data-testid="`${props.dataTestid}-Modal-Detal`"
          :open="state.isShowDetal"
          @unmount-close="unmountCloseModal"
        />
      </Teleport>
    </template>
  </YTable>
</template>

<script setup lang="ts">
import ProductionReadinessCalendar from '@/UI/ProductionReadinessCalendar.vue';
import ModalDetal from '@/components/BaseDetal/ModalDetal.vue';
import ModalProduct from '@/components/BaseProduct/ModalProduct.vue';
import ModalCbed from '@/components/CbEd/ModalCbed.vue';
import { useCatalogEntityPermissions } from '@/extensions/use-catalog-entity-permissions';
import {
  IStockChoosedOrderSupplyTableEmit,
  IStockChoosedOrderSupplyTableProps,
  IStockOrderSupplyChoosedItem
} from '@/components/Sclad/OrderSuppliers/interfaces/interfaces';
import { EntityTypes } from '@pksep/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'StockChoosedOrderSupplyTable'
});

const props = withDefaults(defineProps<IStockChoosedOrderSupplyTableProps>(), {
  dataTestid: 'StockChoosedOrderSupplyTable'
});
const { canViewCatalogEntity, getCatalogEntityViewPermission } =
  useCatalogEntityPermissions();
const emit = defineEmits<IStockChoosedOrderSupplyTableEmit>();

const state = reactive<{
  items: IStockOrderSupplyChoosedItem[];
  isShowProduct: boolean;
  isShowCbed: boolean;
  isShowDetal: boolean;
  selectedId: number | null;
}>({
  items: [],
  isShowCbed: false,
  isShowDetal: false,
  isShowProduct: false,
  selectedId: null
});

const unmountCloseModal = (): void => {
  state.isShowCbed = false;
  state.isShowDetal = false;
  state.isShowProduct = false;
};

watch(
  () => props.items,
  () => {
    init();
  }
);

/**
 * Обрабатывает клие на удаление элемента
 * @param id
 */
const handleClickDelete = (id: number): void => {
  emit('unmount-delete-item', id);
};

/** Передаёт количество и дату вместе, сохраняя остальные поля строки. */
const handleChangeItem = (id: number): void => {
  const item = state.items.find(item => item.id === id);

  if (item)
    emit('unmount-change-item', {
      id: item.id,
      myQuantity: Number(item.myQuantity),
      requiredDate: item.requiredDate
    });
};

/** Сохраняет выбранную или очищенную дату в родительской форме заказа. */
const handleChangePositionDate = (
  value: Date | null,
  item: IStockOrderSupplyChoosedItem
): void => {
  // Используем существующее событие изменения строки для синхронизации формы.
  item.requiredDate = value;
  handleChangeItem(item.id);
};

/**
 * Открывает модальное окно с доп информацие по id
 * @param id
 */
const handleClickName = (id: number): void => {
  if (!canViewCatalogEntity(props.type)) return;

  state.selectedId = id;
  switch (props.type) {
    case EntityTypes.cbed:
      state.isShowCbed = true;
      break;

    case EntityTypes.product:
      state.isShowProduct = true;
      break;

    case EntityTypes.detal:
    case EntityTypes.material:
      state.isShowDetal = true;
      break;

    default:
      break;
  }
};

const init = (): void => {
  state.items = props.items.map(item => ({
    ...item
  }));
};

onMounted(() => {
  init();
});
</script>

<style scoped>
th.stock-choosed-order-supply-table__th {
  height: 66px;
}
.stock-choosed-order-supply-table__th_designation {
  width: 140px;
}

.stock-choosed-order-supply-table__th_name {
  width: clamp(200px, 422px, 100%);
}

.stock-choosed-order-supply-table__th_date {
  width: 240px;
  min-width: 240px;
}

.stock-choosed-order-supply-table__th_count-by-ordere-company {
  width: 80px;
}

.stock-choosed-order-supply-table__th_recommendation {
  width: 80px;
}

.stock-choosed-order-supply-table__th_quantity {
  width: 85px;
}

.stock-choosed-order-supply-table__th_delete {
  width: 34px;
}

.stock-choosed-order-supply-table__td {
  hyphens: auto;
  overflow-wrap: anywhere;
}

.stock-choosed-order-supply-table__input {
  width: 100%;
}

.stock-choosed-order-supply-table__wrapper {
  display: flex;
  justify-content: center;
}

.stock-choosed-order-supply-table__icon {
  color: var(--status-error);
}
</style>
