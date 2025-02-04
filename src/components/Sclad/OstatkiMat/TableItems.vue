<!-- @TODO компонент не работает. нужно объявить функции getRowspanCount getUnit getBalanceDate и тд из миксина -->
<template>
  <div class="table_body">
    <table style="margin-left: 20px">
      <tbody class="fixed_table_10">
        <tr>
          <th data-testid="TableItems-header-Name">Наименование</th>
          <th data-testid="TableItems-header-Unit">ЕИ</th>
          <th data-testid="TableItems-header-BalanceDate">Остаток на дату</th>
          <th data-testid="TableItems-header-PlanConsumption">
            План расход на план
          </th>
          <th data-testid="TableItems-header-PlanResidue">План остаток</th>
          <th data-testid="TableItems-header-AverageConsumption">
            Среднестат. расход
          </th>
          <th data-testid="TableItems-header-MinRemaining">Мин. остаток]</th>
          <th data-testid="TableItems-header-RecommendedResidual">
            Рек остаток
          </th>
          <th data-testid="TableItems-header-Deficit">Дефицит</th>
          <th data-testid="TableItems-header-DeficitInPrice">
            Дефицит в рублях
          </th>
          <th data-testid="TableItems-header-RecommendedOrder">Рек. заказ</th>
          <th data-testid="TableItems-header-PlanIncome">
            План приход (данные по счету)
          </th>
          <th data-testid="TableItems-header-DateComing">Дата прихода</th>
          <th data-testid="TableItems-header-PlanResidueAfterIncome">
            План остаток после план прихода
          </th>
          <th data-testid="TableItems-header-PlanDeficitSurplus">
            План дефицит/Профицит
          </th>
          <th data-testid="TableItems-header-Status">Статус</th>
        </tr>
      </tbody>
      <tbody v-for="item of props.items" :key="item.id">
        <tr>
          <td
            style="width: 100px"
            :rowspan="getRowspanCount(item)"
            @click="e => setObject(item, e.target)"
            class="td-row"
            data-testid="TableItems-cell-Name"
          >
            {{ item.name }}
          </td>
        </tr>
        <tr v-for="it of getRowspanCount(item) - 1" :key="it">
          <td class="center" data-testid="TableItems-cell-Unit">
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td class="center" data-testid="TableItems-cell-BalanceDate">
            {{ getBalanceDate(item, it) }}
          </td>
          <!-- Остаток на дату -->
          <td class="center" data-testid="TableItems-cell-PlanResidue">
            {{ getPlanResidue(item, it) }}
          </td>
          <!-- План расход на план -->
          <td class="center" data-testid="TableItems-cell-PlanConsumption">
            {{ getQuantity(item, it) }}
          </td>
          <!-- План остаток -->
          <td class="center" data-testid="TableItems-cell-AverageConsumption">
            {{ getAverageConsumption(item, it) }}
          </td>
          <!-- Среднестат. расход -->
          <td class="center" data-testid="TableItems-cell-MinRemaining">
            {{ getMinRemaining(item, it) }}
          </td>
          <!-- Мин. остаток -->
          <td class="center" data-testid="TableItems-cell-RecommendedResidual">
            {{ getRecommendedResidual(item, it) }}
          </td>
          <!-- Рек остаток -->
          <td class="center" data-testid="TableItems-cell-Deficit">
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td class="center" data-testid="TableItems-cell-DeficitInPrice">
            {{ getDeficitInPrice(item, it) }}
          </td>
          <!-- Дефицит в рублях -->
          <td class="center" data-testid="TableItems-cell-RecommendedOrder">
            {{ getRecommendedOrder(item, it) }}
          </td>
          <!-- Рек. заказ -->
          <td class="center" data-testid="TableItems-cell-PlanIncome">
            {{ 0 }}
          </td>
          <!-- План приход (данные по счету) -->
          <td class="center" data-testid="TableItems-cell-DateComing">
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата прихода -->
          <td
            class="center"
            data-testid="TableItems-cell-PlanResidueAfterIncome"
          >
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- План остаток после план прихода -->
          <td class="center" data-testid="TableItems-cell-PlanDeficitSurplus">
            {{ getPlanDeficitSurplus(item, it) }}
          </td>
          <!-- План дефицит/Профицит -->
          <td class="center" data-testid="TableItems-cell-Status">
            {{ getStatus(item, it) }}
          </td>
          <!-- Статус -->
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { eSelectSpan } from '@sep-erp-server/zod-shared';
import { reactive } from 'vue';
import { ISelectTypeObjectProps } from '@/components/Sclad/OstatkiMat/interfaces/interfaces';

const props = withDefaults(defineProps<ISelectTypeObjectProps>(), {
  items: () => []
});

const state = reactive({
  tr: null
});

const setObject = (obj, e) => {
  state.tr = eSelectSpan(state.tr, e);
};
</script>

<style scoped>
.table_body {
  height: 750px;
  overflow: auto;
}
</style>
