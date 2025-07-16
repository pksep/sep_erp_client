<template>
  <div data-testid="HeadFilter-Container">
    <div class="filter" data-testid="HeadFilter-Filter-Container">
      <div data-testid="HeadFilter-Filter-Content">
        <h4 data-testid="HeadFilter-Filter-Title-FormList">
          Формируем список сборок/Деталей
        </h4>
        <MiniNavigation
          @unmount="unmountNavOrder"
          :arr-data="[
            'По плану',
            'По заказу покупателя',
            'По производственному заданию',
            'Только дефициты'
          ]"
          :default_item="false"
          :key="randomUUID"
          data-testid="HeadFilter-Filter-MiniNavigation"
        />
        <div class="filter-search-date">
          <YCalendar
            v-if="state.keyDataPickter"
            is-range
            @change="unmountDatepicterRange"
            :range="state.filterObject.range"
            data-testid="ShipmentsTableBlock-DatePickerRange"
          />
        </div>
        <div v-if="state.productionOperationType === StockOrderType.ass">
          <strong
            style="margin-left: 20px"
            data-testid="Assembly-Label-ReadinessForAssembly"
            >Готовность к сборке:</strong
          >
          <select
            class="btn-small select-small"
            v-model="state.filterObject.sortReadiness"
            data-testid="Assembly-Select-ReadinessForAssembly"
          >
            <option :value="SortReadinesEnum.any">Любой</option>
            <option :value="SortReadinesEnum.yes">Да</option>
            <option :value="SortReadinesEnum.no">Нет</option>
          </select>
        </div>

        <div>
          <h4 data-testid="HeadFilter-Filter-Title-SortByParents">
            Сортировка по родителям:
          </h4>
          <div class="operation-object-filter">
            <SelectObject
              :is-show-detal="false"
              :select-is-many="true"
              @unmount="unmountSelectObjects"
              data-testid="HeadFilter-Filter-SelectObject"
            />
            <YBaseFilter
              v-model="state.filterObject.typeOperationIds"
              default-option="Не выбран"
              title="Опреации:"
              :options="state.operationFilterOptions"
              is-search
              is-posible-to-clear
              data-testId="ModalOperationTeh-Content-Block-3-Filter"
              class="modal-operation-teh__filter"
            />
          </div>
        </div>

        <Search
          :placeholder="'Поиск по артиклу и наименованию'"
          @unmount="str => unmountSearch(str)"
          data-testid="HeadFilter-Filter-Search"
        />
      </div>
    </div>

    <ModalShipmentsList
      :musilti-select="true"
      :show-product-name="true"
      :show-buyer-name="true"
      :key="state.shipmentsModalKey"
      :show-tooltip="false"
      v-if="state.shipmentsModalKey"
      :by-customer="[OrderTypeEnum.buyer]"
      @unmount-multiselect="data => unmountMultiselect(data)"
      :data-testid="`HeadFilter-ModalShipmentsList${state.shipmentsModalKey}`"
    />
    <ModalProductionTask
      :key="state.productionTaskModalKey"
      v-if="state.productionTaskModalKey"
      @select="selectProductionTask"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, watch } from 'vue';
import { v4 as uuidv4 } from 'uuid';
import SelectObject from '@/UI/SelectObject';
import MiniNavigation from '@/UI/MiniNavigation';
import ModalShipmentsList from '@/components/IssueShipment/ModalShipmentsList';
import { OrderTypeEnum } from '../enums/enum';
import { IProdTaskState } from './interfaces/interface';
import DatePicterRange from '@/UI/DatePicterRange';
import ModalProductionTask from '@/views/Production/ProductionTask/CreateProductionTask/ModalProductionTask';
import random from 'lodash';
import { useOperationStore } from '@/stores/operation';
import {
  ModelProductionTask,
  SortReadinesEnum,
  StockOrderType
} from '@sep-erp-server/zod-shared';
import { useRoute } from 'vue-router';

const route = useRoute();
const operationStore = useOperationStore();

const emit = defineEmits(['unmount']);

const state = reactive<IProdTaskState>({
  filterObject: {
    byParents: {
      productIds: [],
      cbedIds: [],
      detalIds: []
    },
    byOrder: {
      customer: OrderTypeEnum.buyer,
      orderId: []
    },
    onlyDeficit: false,
    childrenByProductionTaskIds: null,
    searchStr: '',
    range: null,
    typeOperationIds: [],
    sortReadiness: SortReadinesEnum.any
  },
  shipmentsModalKey: null,
  productionTaskModalKey: null,
  keyDataPickter: 1,
  productionOperationType: route.params.productionType as StockOrderType,
  getTypeOperations: computed(() => operationStore.getTypeOperations),
  operationFilterOptions: []
});

watch(
  [
    () => state.filterObject.typeOperationIds,
    () => state.filterObject.sortReadiness
  ],
  () => {
    emit('unmount', state.filterObject);
  }
);

const randomUUID = () => uuidv4();

const unmountMultiselect = data => {
  if (!data || !data.length) {
    state.filterObject.byOrder.orderId = [];
    return;
  }

  state.filterObject.byOrder.orderId = data.map(el => el.id);
  emit('unmount', state.filterObject);
};

const unmountSearch = str => {
  state.filterObject.searchStr = str;
  return emit('unmount', state.filterObject);
};

const selectProductionTask = (productionTask: ModelProductionTask): void => {
  state.filterObject.childrenByProductionTaskIds = [productionTask?.id];
  return emit('unmount', state.filterObject);
};

const unmountNavOrder = (inx: number): void => {
  state.filterObject.byOrder = {
    customer: OrderTypeEnum.buyer,
    orderId: []
  };
  state.filterObject.onlyDeficit = false;

  if (inx === 2) {
    return (state.shipmentsModalKey = randomUUID());
  } else if (inx === 3) {
    return (state.productionTaskModalKey = randomUUID());
  } else if (inx === 4) {
    state.filterObject.onlyDeficit = true;
  }

  return emit('unmount', state.filterObject);
};

const unmountSelectObjects = result => {
  state.filterObject.byParents.productIds = result.products.map(el => el.id);
  state.filterObject.byParents.cbedIds = result.cbeds.map(el => el.id);
  state.filterObject.byParents.detalIds = result.detals.map(el => el.id);

  emit('unmount', state.filterObject);
};

const unmountDatepicterRange = async range => {
  state.keyDataPickter = random(1, 999);
  state.filterObject.range = range;

  emit('unmount', state.filterObject);
};

onMounted(async () => {
  await operationStore.getAllTypeOperations(true);

  state.operationFilterOptions = state.getTypeOperations.map(tOperation => ({
    hint: tOperation.name,
    key: String(tOperation.id),
    value: tOperation.name
  }));
});

emit('unmount', state.filterObject);
</script>

<style scoped>
.filter {
  display: flex;
  width: 100%;
  justify-content: space-between;
}
.filter-search-date {
  display: flex;
  align-items: center;
  width: 100%;
  margin-top: 10px;
}
.operation-object-filter {
  display: flex;
}
.operation-object-filter > div:last-child {
  margin-left: 10px;
}
</style>
