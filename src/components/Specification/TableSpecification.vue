<template>
  <div class="table-yui-kit__border">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored" width="10%">№</th>
          <th class="table-yui-kit__th colored" width="25%">Обозначение</th>
          <th class="table-yui-kit__th colored" width="40%">Наименование</th>
          <th class="table-yui-kit__th colored" width="10%">Ед.</th>
          <th class="table-yui-kit__th colored" width="15%">Кол-вл</th>
        </tr>
      </thead>
      <template
        v-for="(columns, index) of state.tableSpecification"
        :key="columns.title"
      >
        <thead>
          <tr class="table-yui-kit__tr">
            <th
              class="table-yui-kit__th table-specification__colored-th"
              colspan="5"
            >
              {{ columns.title }}
            </th>
          </tr>
        </thead>
        <tbody v-if="columns.entities.length">
          <tr
            v-for="(column, inx) in columns.entities"
            class="table-yui-kit__tr"
            :key="column.id"
            @click="clickFn(index, column.id)"
          >
            <td class="table-yui-kit__td">{{ inx + 1 }}</td>
            <td class="table-yui-kit__td">{{ column.designation }}</td>
            <td class="table-yui-kit__td table-yui-kit__td_text-start">
              {{ column.name }}
            </td>
            <td class="table-yui-kit__td">
              <template v-for="(unit, index) in units" :key="unit">
                <span v-if="column.units === index">
                  {{ unit[column.units] }}</span
                >
              </template>
            </td>
            <td class="table-yui-kit__td table-yui-kit__td-center">
              {{ column.quantity }}
            </td>
          </tr>
        </tbody>
      </template>
    </table>
  </div>
</template>
<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';

const emits = defineEmits(['clickFunctions']);

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => []
});

const state = reactive({
  tableSpecification: []
});

const units = ['шт', 'л', 'кг', 'м', 'м.куб'];

const clickFn = (inx, id) => emits('clickFunction', inx, id);

watchEffect(() => (state.tableSpecification = props.tableSpecification));
</script>

<style scoped>
.table-specification__colored-th {
  color: var(--text-blue);
  font-weight: bold;
  padding: 14.5px 0 !important;
  font-size: 16px;
}

div.table-yui-kit__border {
  max-width: 31.5vw;
  margin: 15px;
}

table.table-yui-kit {
  border: initial;
  margin-top: 0;
  width: 100%;
  font-size: 14px;
  table-layout: fixed;
}

table.table-yui-kit th.table-yui-kit__th.colored {
  --font-color: #1d2433;
  height: 66px;
  font-size: 14px;
  color: var(--font-color);
}

table.table-yui-kit th.table-yui-kit__th.colored {
  padding: 13px 0;
}

td.table-yui-kit__td_text-start {
  text-align: start;
}

table.table-yui-kit tbody {
  tr.table-yui-kit__tr:last-child td.table-yui-kit__td {
    border-bottom: 0.5px solid #e0e0e0;
  }
}
</style>
