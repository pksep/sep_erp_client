<template>
  <BasePage class="consumption-sclad">
    <template #title>Расход со склада</template>

    <template #default>
      <div class="consumption-sclad__content">
        <div class="consumption-sclad__filters">
          <YCalendar
            is-range
            :range
            class="consumption-sclad__calendar"
            @change="handleRange"
          />

          <FilterType
            title="Заказчик"
            :options="stateTable.optionsType"
            v-model="stateTable.type"
            show-clear-button
            :multipy="false"
            class="consumption-sclad__customer"
          />
        </div>

        <div class="consumption-sclad__table-wrapper">
          <ConsumptionScladTable
            :orders="stateTable.items"
            class="consumption-sclad__table"
            @unmount-scroll="callPagination"
            @unmount-save-waybill="unmountChangeWaybill"
          />
        </div>

        <YButton disabled class="consumption-sclad__button" size="small">
          <template #left-icon>
            <YIcon
              class="consumption-sclad__icon"
              name="printer"
              width="16"
              height="16"
            />
          </template>

          <template #default> Печать </template>
        </YButton>
      </div>

      <Loader v-if="state.loader" data-testid="ConsumptionSclad-Loader-Main" />
    </template>
  </BasePage>
</template>
<script setup lang="ts">
import { onMounted, onUnmounted, reactive } from 'vue';
import BasePage from '@/components/BasePage/BasePage.vue';
import FilterType from '@/UI/Filters/FilterType.vue';
import useConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/extensions/use-consumption-sclad-table';
import ConsumptionScladTable from '@/components/Sclad/ConsumptionSclad/ConsumptionScladTable.vue';

const {
  state: stateTable,
  range,
  handleRange,
  callPagination,
  fetchConsumptions,
  unmountChangeWaybill,
  resetFilters
} = useConsumptionScladTable({
  decorators: {
    fetch: calle => {
      return async () => {
        try {
          state.loader = true;

          return await calle();
        } finally {
          state.loader = false;
        }
      };
    }
  }
});

const state = reactive<{
  loader: boolean;
}>({
  loader: false
});

onMounted(async () => {
  await fetchConsumptions();
});

onUnmounted(() => {
  resetFilters();
});
</script>

<style scoped>
.consumption-sclad {
}
.consumption-sclad__content {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.consumption-sclad__filters {
  display: flex;
  gap: 10px;
}

:deep(.consumption-sclad__calendar button button) {
  padding: 0;
  min-height: auto;
}

.consumption-sclad__table-wrapper {
  height: calc(100vh + 24px - 300px);
  padding: 12px;
  background-color: var(--white);
  border-radius: 10px;
}

.consumption-sclad__table-wrapper:has(.scroll-wrapper__track_vertical) {
  padding: 12px 3px 12px 12px;
}

.consumption-sclad__table {
  max-height: calc(100vh - 300px);
}

.consumption-sclad__button {
  align-self: flex-end;
}
</style>
