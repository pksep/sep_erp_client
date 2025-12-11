<template>
  <div>
    <h3 data-testid="ConsumptionAll-Title-AverageConsumption">
      Среднестатистическое потребление
    </h3>
    <div>
      <div class="type-issue">
        <span
          v-for="(entity, index) in state.activeIssueList"
          :key="entity"
          :class="state.activeIssue === index ? 'active' : ''"
          :data-testid="`ConsumptionAll-Span-${entity}`"
          @click="
            () => {
              state.activeIssue = index;
            }
          "
          >{{ entity }}</span
        >
      </div>
      <div class="table-main" data-testid="ConsumptionAll-Div-TableMain">
        <div class="scroll-table" data-testid="ConsumptionAll-Div-ScrollTable">
          <table data-testid="ConsumptionAll-Table-Main">
            <thead data-testid="ConsumptionAll-Thead-Main">
              <tr data-testid="ConsumptionAll-Tr-Headers">
                <th
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Th-Designation"
                  rowspan="2"
                >
                  Обозначение
                </th>
                <th
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Th-Article"
                  rowspan="2"
                >
                  Артикул
                </th>
                <th
                  v-else
                  data-testid="ConsumptionAll-Th-Designation"
                  rowspan="2"
                >
                  Обозначение
                </th>
                <th data-testid="ConsumptionAll-Th-Name" rowspan="2">
                  Наименование
                </th>
                <th
                  colspan="3"
                  data-testid="ConsumptionAll-Th-CalculationValues"
                >
                  Расчетные значения
                </th>
              </tr>
            </thead>
            <tbody>
              <tr data-testid="ConsumptionAll-Tr-Unit">
                <th data-testid="ConsumptionAll-Th-Unit">ЕИ</th>
                <th
                  data-testid="ConsumptionAll-Th-MinStock1Month"
                  style="width: 50px"
                >
                  Минимальный остаток - 1 мес. потребления.
                </th>
                <th
                  data-testid="ConsumptionAll-Th-MinStock3Months"
                  style="width: 50px"
                >
                  Минимальный остаток - 3 мес. потребления.
                </th>
              </tr>
              <tr
                v-for="tt of 44"
                :key="tt"
                :data-testid="`ConsumptionAll-Tr-DataRow${tt}`"
              >
                <td
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Td-Designation"
                >
                  ...
                </td>
                <td data-testid="ConsumptionAll-Td-Article">...</td>
                <td data-testid="ConsumptionAll-Td-Name">...</td>
                <td data-testid="ConsumptionAll-Td-Unit">...</td>
                <td data-testid="ConsumptionAll-Td-MinStock1Month">...</td>
                <td data-testid="ConsumptionAll-Td-MinStock3Months">...</td>
              </tr>
            </tbody>
            <tbody></tbody>
          </table>
        </div>
        <div class="btn-control" data-testid="ConsumptionAll-Div-ButtonControl">
          <button
            class="btn-small btn-add"
            data-testid="ConsumptionAll-Button-ConsumptionChart"
            @click="openGraph"
          >
            График потребления
          </button>
        </div>
      </div>
    </div>
    <ModalGraph
      v-if="state.show_graph"
      :key="state.key_graph"
      :data-testid="`ConsumptionAll-Modal-ConsumptionChart${state.key_graph}`"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import ModalGraph from '@/components/Sclad/ConsumptionAll/ModalGraph';
import { random } from 'lodash';
const state = reactive({
  show_graph: false,
  activeIssue: 0,
  activeIssueList: ['Продукция', 'СБ, Д', 'Материалы и прочее'],
  key_graph: random(1, 999)
});

const openGraph = () => {
  state.show_graph = true;
  state.key_graph = random(1, 999);
};
</script>

<style scoped>
.table_material {
  display: flex;
}
.scroll-table {
  height: 700px;
}
.span_td {
  display: flex;
  flex-direction: column;
}
.table-main {
  width: max-content;
}
.btn-control {
  margin-top: 10px;
}
</style>
