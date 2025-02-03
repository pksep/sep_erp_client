<template>
  <div>
    <h3>Среднестатистическое потребление</h3>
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
          >{{ entity }}</span
        >
      </div>
      <div class="table-main">
        <div class="scroll-table">
          <table>
            <thead>
              <tr>
                <th rowspan="2" v-if="state.activeIssue === 0">Обознчачение</th>
                <th rowspan="2" v-if="state.activeIssue === 0">Артикул</th>
                <th rowspan="2" v-else>Обознчачение</th>
                <th rowspan="2">Наименование</th>
                <th colspan="3">Расчетные значения</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>ЕИ</th>
                <th style="width: 50px">
                  Минимальный остаток - 1 мес. потребления.
                </th>
                <th style="width: 50px">
                  Минимальный остаток - 3 мес. потребления.
                </th>
              </tr>
              <tr v-for="tt of 44" :key="tt">
                <td v-if="state.activeIssue === 0">...</td>
                <td>...</td>
                <td>...</td>
                <td>...</td>
                <td>...</td>
                <td>...</td>
              </tr>
            </tbody>

            <tbody></tbody>
          </table>
        </div>
        <div class="btn-control">
          <button class="btn-small btn-add" @click="openGraph">
            График потребления
          </button>
        </div>
      </div>
    </div>
    <ModalGraph v-if="state.show_graph" :key="state.key_graph" />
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
