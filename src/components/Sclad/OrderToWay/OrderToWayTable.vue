<template>
  <YTableNew class="order-to-way-table">
    <template #head>
      <YHeadTableRowNew class="order-to-way-table__head-row">
        <YTableTh class="order-to-way-table__th">
          <div class="order-to-way-table__wrapper">
            <YCheckbox
              class="order-to-way-table__checkbox"
              v-model="state.isAllSelected"
              @change="handleSelectAll"
            />

            <span class="order-to-way-table__title">Выбрать все</span>
          </div>
        </YTableTh>

        <YTableTh class="order-to-way-table__th"> № </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.number') }}
        </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.dataCreate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.provider') }}
        </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.providerName') }}
        </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.numberWaybillAndDate') }}
        </YTableTh>

        <YTableTh class="order-to-way-table">
          {{ $t('orderToWay.table.headers.sum') }}
        </YTableTh>
      </YHeadTableRowNew>
    </template>

    <template #search>
      <YSearch class="order-to-way-table" />
    </template>

    <template #body>
      <YTableRowNew
        v-for="(material, idx) in state.materials"
        :key="material.id"
        class="order-to-way-table__row"
      >
        <YTableTd class="order-to-way-table__td">
          <div class="order-to-way-table__wrapper">
            <YCheckbox
              v-model="material.isSelected"
              class="order-to-way-table__checkbox"
            />
          </div>
        </YTableTd>

        <YTableTd class="order-to-way-table__td">
          {{ idx + 1 }}
        </YTableTd>

        <YTableTd class="order-to-way-table__td">
          {{ material.numberOrder }}
        </YTableTd>

        <YTableTd class="order-to-way-table__td">
          {{ material.createdAt ? dateToFormat(material.createdAt) : '-' }}
        </YTableTd>

        <YTableTd class="order-to-way-table__td">
          <YBadges disabled :text="material.type" :type="material.typeColor" />
        </YTableTd>

        <YTableTd class="order-to-way-table__td"> </YTableTd>

        <YTableTd class="order-to-way-table__td"></YTableTd>

        <YTableTd class="order-to-way-table__td"></YTableTd>
      </YTableRowNew>
    </template>
  </YTableNew>
</template>

<script setup lang="ts">
import {
  IOrderToWayTableMaterial,
  IOrderToWayTableProps,
  TOrderToWayTableMaterial,
  TOrderToWayTableMaterialColor
} from '@/components/Sclad/OrderToWay/interface';
import { dateToFormat, ModelStockOrder } from '@sep-erp-server/zod-shared';
import { onMounted, reactive, watch } from 'vue';

defineOptions({
  name: 'OrderToWayTable'
});

const props = defineProps<IOrderToWayTableProps>();

const state = reactive<{
  materials: IOrderToWayTableMaterial[];
  isAllSelected: boolean;
}>({
  materials: [],
  isAllSelected: false
});

watch(
  () => props.materials,
  () => {
    setMaterial();
  }
);

const handleSelectAll = (isSelected: boolean): void => {
  state.isAllSelected = isSelected;
  state.materials.forEach(item => {
    item.isSelected = isSelected;
  });
};

const setMaterial = (): void => {
  state.materials = props.materials.map<IOrderToWayTableMaterial>(item => {
    const numberOrder = getNumberOrder(item);
    const [type, typeColor] = getTypeOrder(item);

    return {
      ...item,
      isSelected: false,
      numberOrder,
      typeColor,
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
      return ['assembly', 'purpure'];

    case 'meatall':
      return ['material', 'blue'];

    default:
      return ['material', 'blue'];
  }
};

onMounted(() => {
  setMaterial();
});
</script>

<style scoped></style>
