<template>
  <BasePage class="deficit-material">
    <template #title> Дефицит материалов </template>

    <template #default>
      <div class="deficit-material__content">
        <div class="deficit-material__body">
          <OrderFilter class="deficit-material__order" />

          <div class="deficit-material__filters">
            <YFilterTag
              class="deficit-material__filter deficit-material__filter_status"
              :multiply="false"
              :options="state.statusWorkings"
              :selected-values="[statusWorkingsDeficit.all]"
              :title="`${$t('deficit.izd.filters.titles.status')}:`"
              data-testid="DeficitIzd-Main-Filters-Status"
            />

            <YFilterTag
              class="deficit-material__filter deficit-material__filter_deficit"
              :multiply="false"
              :options="state.enumDeficit"
              :selected-values="[enumDeficit.all]"
              :title="`${$t('deficit.izd.filters.titles.deficit')}:`"
              data-testid="DeficitIzd-Main-Filters-Deficit"
            />
          </div>

          <div class="deficit-material__main">
            <div class="deficit-material__type-filter">
              <RecourcesRepresintation
                class="deficit-material__recources"
                :is-show-entity="false"
              />
            </div>

            <div class="deficit-material__table-wrapper">
              <DeficitMaterialTable class="deficit-material__table" />
            </div>
          </div>
        </div>

        <YButton class="deficit-material__button" size="small">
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
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import BasePage from '@/components/BasePage/BasePage.vue';
import { ITagOption } from '@/components/interface';
import RecourcesRepresintation from '@/components/Recources/RecourcesRepresintation.vue';
import DeficitMaterialTable from '@/components/Sclad/DeficitMaterial/DeficitMaterialTable.vue';
import { useDeficitStore } from '@/stores/deficit';
import { useMaterialStore } from '@/stores/material';
import OrderFilter from '@/UI/OrderFilter/OrderFilter.vue';
import { enumDeficit, statusWorkingsDeficit } from '@sep-erp-server/zod-shared';
import { onMounted, reactive } from 'vue';

defineOptions({
  name: 'DeficitMaterial'
});

const deficitStore = useDeficitStore();
const materialStore = useMaterialStore();

const state = reactive<{
  statusWorkings: ITagOption<statusWorkingsDeficit>[];
  enumDeficit: ITagOption<enumDeficit>[];
}>({
  statusWorkings: [
    {
      label: 'Заказано',
      value: statusWorkingsDeficit.order,
      type: 'green'
    },
    {
      label: 'Не заказано',
      value: statusWorkingsDeficit.notOrder,
      type: 'red'
    }
  ],
  enumDeficit: [
    {
      label: 'Общие',
      value: enumDeficit.common,
      type: 'blue'
    },
    {
      label: 'Заказы покупателя',
      value: enumDeficit.customerOrders,
      type: 'green'
    }
  ]
});

onMounted(() => {
  const isFetch = false;
  if (isFetch) {
    deficitStore.fetchGetAllDeficitPPM();
    materialStore.clearMaterial();
  }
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
  grid-template-rows: 44px auto;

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
  grid-area: table;

  width: 100%;

  display: flex;
  gap: var(--horizontal-gap, 10px);
  overflow: auto;
}

.deficit-material__type-filter {
  --max-height-table: calc(100vh - 385px);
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
}

.deficit-material__button {
  align-self: flex-end;
}

.deficit-material__icon {
}
</style>
