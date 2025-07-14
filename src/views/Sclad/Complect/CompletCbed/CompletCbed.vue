<template>
  <BasePage class="complect-cbed" data-testid="CompletCbed">
    <template #title> Комплктация сборок на план </template>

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
            :type="IzdType.cbed"
            @unmount-scroll="callPagination"
            @unmount-search="unmountSearch"
          />
        </div>
      </div>

      <Loader data-testid="CompletCbed-Loader-Main" v-if="state.loader" />
    </template>
  </BasePage>
  <div>
    <h3 data-testid="CompletCbed-Title-AssemblyKittingOnPlan">
      Комплектация сборок на план
    </h3>
    <h4 data-testid="CompletCbed-Subtitle-SortByParent">
      Сортировка по родителю:
    </h4>
    <SelectObject
      data-testid="CompletCbed-SelectObject-Main"
      @unmount="unmount_select_object"
      ref="selectedObjectRef"
    />
    <div class="table_block">
      <TableComplect
        data-testid="CompletCbed-TableComplect-Main"
        :type="IzdType.cbed"
        :models-include="[IzdType.cbed]"
        :parent-type="state.parentType"
        @unmount-clear-selected-object="clearSelectedObject"
      />
    </div>
  </div>
</template>
<script setup lang="ts">
import SelectObject from '@/UI/SelectObject';
import TableComplect from '@/components/Sclad/Complect/TableComplect';
import { onMounted, reactive, ref } from 'vue';
import { useAssembleStore } from '@/stores/assemble';
import { IzdType, OrderTypeEnum } from '@sep-erp-server/zod-shared';
import BasePage from '@/components/BasePage/BasePage.vue';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import TableComplectNew from '@/components/Sclad/Complect/TableComplectNew.vue';
import useAssembleComplectTable from '@/components/Sclad/Complect/extensions/use-assemble-complect-table';
import Chip from '@/UI/Chips/Chip.vue';
import ParentFilter from '@/UI/ParentFilter.vue';
import { IParentItems } from '@/UI/interfaces/parent-filter';

const assembleStore = useAssembleStore();
const {
  fetchComplects,
  state: stateTable,
  callPagination
} = useAssembleComplectTable(IzdType.cbed, {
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

const selectedObjectRef = ref(null);

const unmount_select_object = data => {
  if (!data) {
    state.loader = true;
    assembleStore.clearAssemble();
    state.parentType = null;
    state.loader = false;
    return;
  }
  const { select_type, entity } = data;
  assembleStore.clearAssemble();
  state.parentType = {
    parent_id: entity.id,
    parent_type: select_type
  };

  state.loader = false;
};

const clearSelectedObject = () => {
  selectedObjectRef.value.clear();
};

onMounted(async () => {
  await fetchComplects();
});
</script>

<style scoped>
.block {
  padding: 5px;
}
.block .btn {
  margin: 0px;
}
#operation > p {
  font-size: small;
  font-weight: bold;
  margin: 0;
}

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

.complect-cbed__chip {
}

.complect-cbed__table {
  max-height: calc(100vh - 250px);
}
</style>
