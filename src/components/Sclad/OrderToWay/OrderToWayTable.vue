<template>
  <YTableNew class="order-to-way-table" @unmount-scroll="unmountScroll">
    <template #head>
      <YHeadTableRowNew class="order-to-way-table__head-row">
        <YTableTh
          class="order-to-way-table__th order-to-way-table__th_checkbox"
        >
          <div class="order-to-way-table__wrapper">
            <YCheckbox
              class="order-to-way-table__checkbox"
              size="small"
              v-model="state.isAllSelected"
              @change="handleSelectAll"
            />
          </div>
        </YTableTh>

        <YTableTh class="order-to-way-table__th order-to-way-table__th_count">
          №
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_number">
          {{ $t('orderToWay.table.headers.number') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_date-create">
          {{ $t('orderToWay.table.headers.dataCreate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_provider">
          {{ $t('orderToWay.table.headers.provider') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_name-provider"
        >
          {{ $t('orderToWay.table.headers.nameProveder') }}
        </YTableTh>

        <YTableTh
          class="order-to-way-table order-to-way-table__th_number-waybill"
        >
          {{ $t('orderToWay.table.headers.numberWaybillAndDate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table order-to-way-table__th_sum">
          {{ $t('orderToWay.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch
        show-history
        v-model="state.searchString"
        class="order-to-way-table__search"
        @enter="handleSearch"
      />
    </template>

    <template #body>
      <template v-for="(material, idx) in state.orders" :key="material.id">
        <OrderToWayTooltip :item="material.item">
          <template #default="{ handleMouseEnter, handleMouseLeave }">
            <YTableRowNew
              class="order-to-way-table__row"
              @mouseenter="handleMouseEnter"
              @mouseleave="handleMouseLeave"
              @click="handleCheckout(!material.isSelected, material)"
            >
              <YTableTd class="order-to-way-table__td">
                <div class="order-to-way-table__wrapper">
                  <YCheckbox
                    v-model="material.isSelected"
                    size="small"
                    class="order-to-way-table__checkbox"
                    @change="isSelected => handleCheckout(isSelected, material)"
                  />
                </div>
              </YTableTd>

              <!-- Порядковый номер -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                {{ idx + 1 }}
              </YTableTd>

              <!-- Номер заказа -->
              <YTableTd class="order-to-way-table__td">
                {{ material.numberOrder }}
              </YTableTd>

              <!-- Дата создания -->
              <YTableTd class="order-to-way-table__td">
                {{
                  material.createdAt ? dateToFormat(material.createdAt) : '-'
                }}
              </YTableTd>

              <!-- Тип поставщика -->
              <YTableTd class="order-to-way-table__td">
                <YBadges
                  disabled
                  :text="
                    $t(`orderToWay.table.body.providerType.${material.type}`)
                  "
                  :type="material.typeColor"
                />
              </YTableTd>

              <!-- Наименование поставщика -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_link"
              >
                {{ material.name }}
              </YTableTd>

              <!-- Номер счета и дата -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                {{
                  material.createdAt ? dateToFormat(material.createdAt) : '-'
                }}
              </YTableTd>

              <!-- Сумма, руб -->
              <YTableTd
                class="order-to-way-table__td order-to-way-table__td_center"
              >
                -
              </YTableTd>
            </YTableRowNew>
          </template>
        </OrderToWayTooltip>
      </template>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import { OrderToWayProviderEnum } from '@/components/Sclad/OrderToWay/enum';
import {
  IOrderToWayTableEmit,
  IOrderToWayTableMaterial,
  IOrderToWayTableProps,
  TOrderToWayTableMaterial,
  TOrderToWayTableMaterialColor,
  TOrderToWayTooltip
} from '@/components/Sclad/OrderToWay/interface';
import OrderToWayTooltip from '@/components/Sclad/OrderToWay/OrderToWayTooltip.vue';
import useTransate from '@/extensions/use-translate';
import { dateToFormat, ModelStockOrder } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderToWayTable'
});

const { $tt } = useTransate();

const props = defineProps<IOrderToWayTableProps>();
const emit = defineEmits<IOrderToWayTableEmit>();

const state = reactive<{
  orders: IOrderToWayTableMaterial[];
  isAllSelected: boolean;
  searchString: string;
}>({
  orders: [],
  isAllSelected: false,
  searchString: ''
});

const unmountScroll = (event: Event): void => {
  emit('unmount-scroll', event);
};

watch(
  () => props.orders,
  () => {
    setMaterial();
  }
);

const handleSelectAll = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;
  state.orders.forEach(item => {
    item.isSelected = isSelected;
  });

  const ids = state.orders.map(order => order.id);

  emit('unmount-select', ids);
};

const handleCheckout = (
  isSelected: boolean,
  order: IOrderToWayTableMaterial
): void => {
  order.isSelected = isSelected;

  const ids = state.orders
    .filter(order => order.isSelected)
    .map(order => order.id);

  setAllSelected();

  emit('unmount-select', ids);
};

const handleSearch = (value: string): void => {
  emit('unmount-search', value);
};

const setAllSelected = (): void => {
  const isAllSelected = state.orders.every(order => order.isSelected);

  state.isAllSelected = isAllSelected;
};

const setMaterial = (): void => {
  state.orders = props.orders.map<IOrderToWayTableMaterial>(order => {
    const numberOrder = getNumberOrder(order);
    const [type, typeColor] = getTypeOrder(order);
    const sum = '-';
    const name = getName(order);
    const item = getItem(order);

    return {
      ...order,
      isSelected: false,
      numberOrder,
      typeColor,
      sum,
      name,
      item,
      type
    };
  });
};

const getNumberOrder = (item: ModelStockOrder): string => {
  let numberOrder = '-';

  if (item.number_order) {
    numberOrder = item.number_order;

    if (item.createdAt) {
      numberOrder += ` от ${dateToFormat(item.createdAt)}`;
    }
  }

  return numberOrder;
};

const getTypeOrder = (
  item: ModelStockOrder
): [TOrderToWayTableMaterial, TOrderToWayTableMaterialColor] => {
  switch (item.type) {
    case 'ass':
      return [OrderToWayProviderEnum.assembly, 'violet'];

    case 'metall':
      return [OrderToWayProviderEnum.metallowirking, 'blue'];

    default:
      return [OrderToWayProviderEnum.company, 'green'];
  }
};

const getName = (item: ModelStockOrder): string => {
  switch (item.type) {
    case 'ass':
      return $tt('orderToWay.table.body.names.assembly');

    case 'metall':
      return $tt('orderToWay.table.body.names.metalloworking');

    default:
      return $tt('orderToWay.table.body.names.assembly');
  }
};

const getItem = (order: ModelStockOrder): TOrderToWayTooltip | null => {
  if (order.items?.length) {
    const item = order.items[0];
    if (item.detal) return item.detal;
    if (item.cbed) return item.cbed;
    if (item.product) return item.product;
  }

  return null;
};

onMounted(() => {
  setMaterial();
});
</script>

<style scoped>
.order-to-way-table {
}
.order-to-way-table__head-row {
}

th.order-to-way-table__th {
  height: 66px;
}

.order-to-way-table__th_checkbox {
  width: 50px;
}

.order-to-way-table__th_count {
  width: 65px;
}

.order-to-way-table__th_number {
  width: 200px;
}

.order-to-way-table__th_date-create,
.order-to-way-table__th_sum {
  width: 120px;
}

.order-to-way-table__th_provider {
  width: 146px;
}

.order-to-way-table__th_name-provider {
  width: 350px;
}

.order-to-way-table__th_number-waybill {
  width: 145px;
}

.order-to-way-table__wrapper {
  display: flex;
  justify-content: center;
}

.order-to-way-table__search {
  max-width: 655px;
}

.order-to-way-table__checkbox {
}

.order-to-way-table__row {
  transition: all 0.2s ease;
}

.order-to-way-table__row:hover {
  background-color: var(--blue11);
}

.order-to-way-table__td {
}
.order-to-way-table__td_link {
  color: #2563ed;
  text-decoration: underline;
  text-underline-offset: 3px;
  text-decoration-skip-ink: none;
}

.order-to-way-table__td_center {
  text-align: center;
}
</style>
