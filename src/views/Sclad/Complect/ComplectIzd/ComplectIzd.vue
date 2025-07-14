<template>
  <BasePage class="complect-cbed" data-testid="CompletCbed">
    <template #title> Комплектация сборок на план </template>

    <template #default>
      <div class="complect-cbed__content" data-testid="CompletCbed-Content">
        <OrderFilter
          class="complect-cbed__order"
          data-testid="CompletCbed-Content-OrderFilter"
          :subtype-entity="[IzdType.cbed]"
          @unmount-type="unmountChangeTypeOrderFilter"
          @unmount-select="unmountSelectOrderFilter"
        />

        <ParentFilter
          class="complect-cbed__filter"
          data-testid="CompletCbed-Content-ParentFilter"
          :is-show-detal="false"
          @unmount-select="unmountParent"
        />

        <div
          class="complect-cbed__table-wrapper"
          data-testid="CompletCbed-Content-Table"
        >
          <div
            class="complect-cbed__chips"
            data-testid="CompletCbed-Content-Table-Chips"
          >
            <Chip
              v-model="stateTable.type"
              name="kits"
              value="all"
              type="radio"
              class="complect-cbed__chip"
              data-testid="CompletCbed-Content-Table-Chips-All"
            >
              Все наборы
            </Chip>

            <Chip
              v-model="stateTable.type"
              name="kits"
              value="changed"
              type="radio"
              class="complect-cbed__chip"
              variant="danger"
              data-testid="CompletCbed-Content-Table-Chips-Changed"
            >
              Измененные наборы ({{ stateTable.countDisactiveKit }})
            </Chip>
          </div>

          <TableComplectNew
            class="complect-cbed__table"
            data-testid="CompletCbed-Content-Table-Table"
            :items="stateTable.items"
            :type="IzdType.product"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>
      </div>

      <Loader data-testid="CompletCbed-Loader-Main" v-if="state.loader" />
    </template>
  </BasePage>
  <div data-testid="ComplectIzd-Container">
    <h3 data-testid="ComplectIzd-Title">Комплектация Изделий на план</h3>
    <div class="table_block" data-testid="ComplectIzd-TableBlock">
      <TableComplect
        data-testid="ComplectIzd-TableComplect"
        :type="IzdType.product"
        :modelsInclude="[IzdType.product]"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { IzdType, OrderTypeEnum } from '@sep-erp-server/zod-shared';
import TableComplect from '@/components/Sclad/Complect/TableComplect';
import { onMounted, reactive } from 'vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import { IParentItems } from '@/UI/interfaces/parent-filter';
import TableComplectNew from '@/components/Sclad/Complect/TableComplectNew.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';

const {
  fetchComplects,
  state: stateTable,
  callPagination
} = useAssembleComplectTable(IzdType.product, {
  decorators: {
    fetch: calle => {
      return async (...args) => {
        try {
          state.loader = true;

          return await calle(...args);
        } finally {
          state.loader = false;
        }
      };
    }
  }
});
const state = reactive({
  loader: false,
  parentType: null
});

// Ввод поиска
const unmountSearch = async (value: string): Promise<void> => {
  stateTable.searchString = value;
};

// Смена типа в фильтре заказов
const unmountChangeTypeOrderFilter = (type: OrderTypeEnum): void => {
  stateTable.typeEntity = type;
};

// Получение id выбранных заказов в фильтре заказа
const unmountSelectOrderFilter = (ids: number[]): void => {
  switch (stateTable.typeEntity) {
    case OrderTypeEnum.buyer:
      stateTable.shipmentsIds = ids;
      break;

    case OrderTypeEnum.sclad:
      stateTable.stockIds = ids;
      break;
  }
};

const unmountParent = (data: IParentItems | IParentItems[]): void => {
  if (Array.isArray(data)) {
    if (data.length) {
      stateTable.parent = data[0];
    } else {
      stateTable.parent = null;
    }
  } else {
    stateTable.parent = data;
  }
};

onMounted(async () => {
  await fetchComplects();
});
</script>

<style scoped>
.complect-cbed {
}
.complect-cbed__content {
  display: grid;
  grid-template-areas: 'order filter' 'table table';
  grid-template-columns: 380px auto;
  gap: 15px 10px;
}

.complect-cbed__content:has(.order-filter_open) {
  grid-template-areas: 'order filter' 'order table';
}

.complect-cbed__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 280px);
}

.complect-cbed :deep(.select-list-yui-kit__current) {
  width: 400px;
}

:deep(.parent-filter) {
  --width: 400px;
}

.complect-cbed__table-wrapper {
  width: 100%;
  display: flex;
  overflow-y: hidden;
  flex-direction: column;
  grid-area: table;
  height: calc(100vh - 230px);
  padding: 10px;
  gap: 10px;

  border-radius: 10px;

  background-color: var(--white);
}

.complect-cbed__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 10px 1px 10px 10px;
}

.complect-cbed__content:has(.order-filter_open) .complect-cbed__table-wrapper {
  padding: 10px;
}

.complect-cbed__chips {
  display: flex;
  gap: 10px;
}

.complect-cbed__table {
  max-height: calc(100vh - 250px);
}
</style>
