<template>
  <div>
    <h3 data-testid="ConsumptionAll-Title-СреднестатистичскоеПотребление">
      Среднестатистическое потребление
    </h3>
    <div>
      <div class="type-issue">
        <span
          v-for="(entity, index) in state.activeIssueList"
          :key="entity"
          @click="
            () => {
              state.activeIssue = index;
            }
          "
          :class="state.activeIssue === index ? 'active' : ''"
          :data-testid="`ConsumptionAll-Span-${entity}`"
          >{{ entity }}</span
        >
      </div>
      <div class="table-main" data-testid="ConsumptionAll-Div-TableMain">
        <div class="scroll-table" data-testid="ConsumptionAll-Div-ScrollTable">
          <table data-testid="ConsumptionAll-Table-Основной">
            <thead data-testid="ConsumptionAll-Thead-Основной">
              <tr data-testid="ConsumptionAll-Tr-Заголовки">
                <th
                  rowspan="2"
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Th-Обозначение"
                >
                  Обознчачение
                </th>
                <th
                  rowspan="2"
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Th-Артикул"
                >
                  Артикул
                </th>
                <th
                  rowspan="2"
                  v-else
                  data-testid="ConsumptionAll-Th-Обозначение"
                >
                  Обознчачение
                </th>
                <th rowspan="2" data-testid="ConsumptionAll-Th-Наименование">
                  Наименование
                </th>
                <th
                  colspan="3"
                  data-testid="ConsumptionAll-Th-РасчетныеЗначения"
                >
                  Расчетные значения
                </th>
              </tr>
            </thead>
            <tbody>
              <tr data-testid="ConsumptionAll-Tr-ЕИ">
                <th data-testid="ConsumptionAll-Th-ЕИ">ЕИ</th>
                <th
                  style="width: 50px"
                  data-testid="ConsumptionAll-Th-МинОстаток1Мес"
                >
                  Минимальный остаток - 1 мес. потребления.
                </th>
                <th
                  style="width: 50px"
                  data-testid="ConsumptionAll-Th-МинОстаток3Мес"
                >
                  Минимальный остаток - 3 мес. потребления.
                </th>
              </tr>
              <tr
                v-for="tt of 44"
                :key="tt"
                data-testid="ConsumptionAll-Tr-ДанныеСтроки"
              >
                <td
                  v-if="state.activeIssue === 0"
                  data-testid="ConsumptionAll-Td-Обозначение"
                >
                  ...
                </td>
                <td data-testid="ConsumptionAll-Td-Артикул">...</td>
                <td data-testid="ConsumptionAll-Td-Наименование">...</td>
                <td data-testid="ConsumptionAll-Td-ЕИ">...</td>
                <td data-testid="ConsumptionAll-Td-МинОстаток1Мес">...</td>
                <td data-testid="ConsumptionAll-Td-МинОстаток3Мес">...</td>
              </tr>
            </tbody>

            <tbody></tbody>
          </table>
        </div>
        <div class="btn-control" data-testid="ConsumptionAll-Div-ButtonControl">
          <button
            class="btn-small btn-add"
            @click="openGraph"
            data-testid="ConsumptionAll-Button-ГрафикПотребления"
          >
            График потребления
          </button>
        </div>
      </div>
    </div>
    <ModalGraph
      v-if="state.show_graph"
      :key="state.key_graph"
      data-testid="ConsumptionAll-Modal-ГрафикПотребления"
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
