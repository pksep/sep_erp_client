<template>
  <BasePage class="deficit-material">
    <template #title> Дефицит материалов </template>

    <template #default>
      <div class="deficit-material__content">
        <div class="deficit-material__body">
          <OrderFilter
            class="deficit-material__order"
            :selected-ids="staticOrderIds"
            :type-entity="stateTable.selectedTypeOrder"
            @unmount-select="unmountSelectOrderFilter"
            @unmount-type="unmountChangeTypeOrderFilter"
          />

          <div class="deficit-material__filters">
            <YFilterTag
              class="deficit-material__filter deficit-material__filter_status"
              :multiply="false"
              :options="stateTable.statusWorkings"
              :selected-values="[stateTable.selectedStatusWorking]"
              :title="`${$t('deficit.izd.filters.titles.status')}:`"
              @change="unmountChangeStatusWorking"
            />

            <YFilterTag
              class="deficit-material__filter deficit-material__filter_deficit"
              :multiply="false"
              :options="stateTable.enumDeficit"
              :selected-values="[stateTable.selectedEnumDeficit]"
              :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
              @change="unmountChangeEnumDeficit"
            />
          </div>

          <div class="deficit-material__main">
            <div class="deficit-material__type-filter">
              <RecourcesRepresintation
                class="deficit-material__recources"
                type="contrast"
                :is-show-entity="false"
                :switches-type="[EnumEntityDeliveryItem.material]"
                :selected-type="typeEntityLabel"
                :selected-subtype="subtypeEntityLabel"
                :selected-type-id="stateTable.entityTypeId"
                :selected-subtype-id="stateTable.entitySubtypeId"
                @unmount-change-entity-type="unmountChangeEntityType"
                @unmount-change-entity-subtype="unmountChangeEntitySubType"
                @unmount-select-subtype="unmountSelectEntitySubtype"
                @unmount-select-type="unmountSelectEntityType"
              />
            </div>

            <div class="deficit-material__table-wrapper">
              <DeficitMaterialTable
                class="deficit-material__table"
                :items="stateTable.items"
                :search-value="stateTable.searchValue"
                @unmount-search="unmountSearch"
                @unmount-scroll="callPagination"
                @unmount-select="unmountSelectItems"
              />
            </div>
          </div>
        </div>

        <YButton
          class="deficit-material__button"
          size="small"
          :disabled="isDisabledToCreateOrder"
          @click="handleClickOnCreateOrder"
        >
          <template #left-icon>
            <YIcon
              class="deficit-material__icon"
              name="plus"
              width="16"
              height="16"
            />
          </template>

          <template #default> Создать заказ </template>
        </YButton>
      </div>

      <ModalAddProviderOrderSupply
        :open="state.isShowOrderSupply"
        @unmount-close="unmountCloseModal"
      />

      <Loader v-if="state.loader" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive } from 'vue';
import useDeficitMaterialTable from '@/components/Sclad/DeficitMaterial/extension/use-deficit-material-table';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import DeficitMaterialTable from '@/components/Sclad/DeficitMaterial/DeficitMaterialTable.vue';
import {
  enumDeficit,
  EnumEntityDeliveryItem,
  OrderTypeEnum,
  statusWorkingsDeficit
} from '@pksep/zod-shared';
import ModalAddProviderOrderSupply from '@/components/Sclad/OrderSuppliers/ModalAddProviderOrderSupply.vue';
import { IDeficitMaterialItem } from '@/components/Sclad/DeficitMaterial/interfaces/interfaces';

defineOptions({
  name: 'DeficitMaterial'
});

const props = defineProps<{
  q?: string;
  sTypeEntity?: EnumEntityDeliveryItem;
  sSubtypeEntity?: string;
  statusWorking?: statusWorkingsDeficit;
  statusDeficit?: enumDeficit;
  ordersIds?: string[];
  orderType?: OrderTypeEnum;
  entityTypeId?: string;
  entitySubtypeId?: string;
}>();

const {
  unmountSearch,
  callPagination,
  state: stateTable,
  staticOrderIds,
  fetchMaterials,
  subtypeEntityLabel,
  typeEntityLabel,
  unmountChangeStatusWorking,
  unmountChangeEnumDeficit,
  unmountChangeEntityType,
  unmountChangeEntitySubType,
  unmountSelectOrderFilter,
  unmountChangeTypeOrderFilter,
  unmountSelectEntitySubtype,
  unmountSelectEntityType
} = useDeficitMaterialTable({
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
  },
  filters: {
    searchValue: props.q,
    selectedEntityType: props.sTypeEntity,
    selectedEntitySubType: props.sSubtypeEntity
      ? +props.sSubtypeEntity
      : undefined,
    selectedStatusWorking: props.statusWorking,
    selectedEnumDeficit: props.statusDeficit,
    selectedOrderIds: props.ordersIds
      ? Array.isArray(props.ordersIds)
        ? props.ordersIds.map(order => Number(order))
        : [Number(props.ordersIds)]
      : undefined,
    selectedTypeOrder: props.orderType,
    entityTypeId: +props.entityTypeId,
    entitySubtypeId: +props.entitySubtypeId
  }
});

const state = reactive<{
  loader: boolean;
  isShowOrderSupply: boolean;
  selectedItems: IDeficitMaterialItem[];
}>({
  loader: false,
  isShowOrderSupply: false,
  selectedItems: []
});

const isDisabledToCreateOrder = computed(
  () => state.selectedItems.length === 0
);

/**
 * Обрабатывает закрытие модальных окон
 */
const unmountCloseModal = (): void => {
  state.isShowOrderSupply = false;
};

const unmountSelectItems = (items: IDeficitMaterialItem[]): void => {
  state.selectedItems = items;
};

/**
 * Обрабатывает клик на кнопку "Создать заказ"
 *
 * Открывает модальное окно заказа у поставщика
 */
const handleClickOnCreateOrder = (): void => {
  state.isShowOrderSupply = true;
};

const reset = (): void => {
  state.selectedItems = [];
};

onMounted(() => {
  fetchMaterials();
});

onUnmounted(() => {
  reset();
});
</script>

<style scoped>
.deficit-material {
}
.deficit-material__content {
  --horizontal-gap: 10px;

  display: flex;
  flex-direction: column;
  gap: 15px;
}

.deficit-material__body {
  display: grid;

  gap: 15px var(--horizontal-gap, 10px);

  grid-template-columns: 380px auto;
  grid-template-rows: 44px calc(100vh - 273px);

  grid-template-areas:
    'order filter'
    'table table';
}

.deficit-material:has(.order-filter_open) .deficit-material__body {
  grid-template-areas:
    'order filter'
    'order table';
}

.deficit-material__order {
  grid-area: order;
  --order-filter-table-height: calc(100vh - 326px);
}

.deficit-material__filters {
  grid-area: filter;
  display: flex;
  gap: var(--horizontal-gap, 10px);
}

.deficit-material__filter {
}
.deficit-material__filter_status {
}

.deficit-material__filter_deficit {
}

.deficit-material__fulter {
}

.deficit-material__main {
  --max-height-table: calc(100vh - 385px);
  grid-area: table;

  width: 100%;

  display: flex;
  gap: var(--horizontal-gap, 10px);
  overflow: auto;
}

.deficit-material__type-filter {
  width: 602px;

  padding: 10px 1px 10px 10px;

  flex-shrink: 0;

  background-color: var(--white);
  border-radius: 10px;
}

.deficit-material__table-wrapper {
  overflow: auto;
  background-color: var(--white);
  padding: 10px;
  border-radius: 10px;
}

.deficit-material__table {
  height: calc(100vh - 293px);
}

.deficit-material__button {
  align-self: flex-end;
}

.deficit-material__icon {
}
</style>
