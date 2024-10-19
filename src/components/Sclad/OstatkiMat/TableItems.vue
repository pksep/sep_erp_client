<!-- @TODO компонент не работает. нужно объявить функции getRowspanCount getUnit getBalanceDate и тд из миксина -->
<template>
  <div class="table_body">
    <table style="margin-left: 20px">
      <tbody class="fixed_table_10">
        <tr>
          <th>Наименование</th>
          <th>ЕИ</th>
          <th>Остаток на дату</th>
          <th>План расход на план</th>
          <th>План остаток</th>
          <th>Среднестат. расход</th>
          <th>Мин. остаток</th>
          <th>Рек остаток</th>
          <th>Дефицит</th>
          <th>Дефицит в рублях</th>
          <th>Рек. заказ</th>
          <th>План приход (данные по счету)</th>
          <th>Дата прихода</th>
          <th>План остаток после план прихода</th>
          <th>План дефицит/Профицит</th>
          <th>Статус</th>
        </tr>
      </tbody>
      <tbody v-for="item of props.items" :key="item.id">
        <tr>
          <td
            style="width: 100px"
            :rowspan="getRowspanCount(item)"
            @click="e => setObject(item, e.target)"
            class="td-row"
          >
            {{ item.name }}
          </td>
        </tr>
        <tr v-for="it of getRowspanCount(item) - 1" :key="it">
          <td class="center">
            {{ getUnit(item, it) }}
          </td>
          <!-- Единица измерения -->
          <td class="center">
            {{ getBalanceDate(item, it) }}
          </td>
          <!-- Остаток на дату -->
          <td class="center">
            {{ getPlanResidue(item, it) }}
          </td>
          <!-- План расход на план -->
          <td class="center">
            {{ getQuantity(item, it) }}
          </td>
          <!-- План остаток -->
          <td class="center">
            {{ getAverageConsumption(item, it) }}
          </td>
          <!-- Среднестат. расход -->
          <td class="center">
            {{ getMinRemaining(item, it) }}
          </td>
          <!-- Мин. остаток -->
          <td class="center">
            {{ getRecommendedResidual(item, it) }}
          </td>
          <!-- Рек остаток -->
          <td class="center">
            {{ getDeficit(item, it) }}
          </td>
          <!-- Дефицит -->
          <td class="center">
            {{ getDeficitInPrice(item, it) }}
          </td>
          <!-- Дефицит в рублях -->
          <td class="center">
            {{ getRecommendedOrder(item, it) }}
          </td>
          <!-- Рек. заказ -->
          <td class="center">
            {{ 0 }}
          </td>
          <!-- План приход (данные по счету) -->
          <td class="center">
            {{ getDateComing(item, it) }}
          </td>
          <!-- Дата прихода -->
          <td class="center">
            {{ getPlanBalabceAfterIncomePlan(item, it) }}
          </td>
          <!-- План остаток после план прихода -->
          <td class="center">
            {{ getPlanDeficitSurplus(item, it) }}
          </td>
          <!-- План дефицит/Профицит -->
          <td class="center">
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
