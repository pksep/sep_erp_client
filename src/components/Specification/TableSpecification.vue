<template>
  <div
    class="table-yui-kit__border"
    data-testid="Specification-TableSpecification"
  >
    <table class="table-yui-kit" :data-testid="props.dataTestid">
      <thead
        class="table-yui-kit__thead"
        data-testid="Specification-TableSpecification-Thead"
      >
        <tr
          class="table-yui-kit__tr"
          data-testid="TableSpecification-Thead-TableRow"
        >
          <th
            class="table-yui-kit__th colored"
            width="10%"
            data-testid="TableSpecification-Thead-TableRow"
          >
            №
          </th>
          <th
            class="table-yui-kit__th colored"
            width="25%"
            data-testid="TableSpecification-Thead-Designation"
          >
            Обозначение
          </th>
          <th
            class="table-yui-kit__th colored"
            width="40%"
            data-testid="TableSpecification-Thead-Name"
          >
            Наименование
          </th>
          <th
            class="table-yui-kit__th colored"
            width="10%"
            data-testid="TableSpecification-Thead-Ez"
          >
            Ед.
          </th>
          <th
            class="table-yui-kit__th colored"
            width="15%"
            data-testid="TableSpecification-Thead-Quantity"
          >
            Кол-во
          </th>
        </tr>
      </thead>
      <tbody data-testid="TableSpecification-Tbody">
        <template
          v-for="(columns, index) of state.tableSpecification"
          :key="columns.title"
        >
          <template v-if="columns.entities">
            <tr
              class="table-yui-kit__tr"
              :data-testid="`TableSpecification-Tbody-TableRowHead${index}`"
            >
              <td
                class="table-yui-kit__td table-specification__colored-th"
                :data-testid="`TableSpecification-TableRowHead${index}-Title`"
                colspan="5"
              >
                {{ columns.title }}
              </td>
            </tr>
          </template>
          <template v-if="columns.entities?.length">
            <tr
              v-for="(column, inx) in columns.entities"
              class="table-yui-kit__tr"
              :key="column.id"
              @click="clickFn(index, column.id)"
              :data-testid="`TableSpecification-TableRowEntity${column.id}`"
            >
              <td
                class="table-yui-kit__td"
                :data-testid="`TableSpecification-TableEntity${column.id}-TableDataIndex`"
              >
                {{ inx + 1 }}
              </td>
              <td
                :data-testid="`TableSpecification-TableEntity${column.id}-TableDataDesignation`"
                class="table-yui-kit__td"
              >
                {{ column.designation }}
              </td>
              <td
                class="table-yui-kit__td table-yui-kit__td_text-start"
                :data-testid="`TableSpecification-TableEntity${column.id}-TableDataName`"
              >
                {{ column.name }}
              </td>
              <td
                class="table-yui-kit__td"
                :data-testid="`TableSpecification-TableEntity${column.id}-TableDataUnit`"
              >
                <template v-for="(unit, index) in units" :key="unit">
                  <span
                    v-if="column.units - 1 === index"
                    :data-testid="`TableSpecification-TableEntity${column.id}-TableDataUnit`"
                  >
                    {{ unit }}
                  </span>
                </template>
                <span
                  v-if="!column.units"
                  :data-testid="`TableSpecification-TableEntity${column.id}-TableDataUnit`"
                >
                  {{ 'шт' }}
                </span>
              </td>
              <td
                class="table-yui-kit__td table-yui-kit__td-center"
                :data-testid="`TableSpecification-TableEntity${column.id}-TableDataQuantity`"
              >
                {{ column.quantity }}
              </td>
            </tr>
          </template>
        </template>
      </tbody>
    </table>
  </div>
</template>
<script setup lang="ts">
import { reactive, watchEffect } from 'vue';
import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';

const emits = defineEmits(['clickFunction']);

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

  &:hover {
    background-color: var(--white);
  }
}

div.table-yui-kit__border {
  --margin-bottom: 0px;
  width: var(--width, inherit);
}

table.table-yui-kit {
  border: initial;
  margin-top: 0;
  font-size: 14px;
  width: 100%;
  table-layout: fixed;
  background-color: var(--white);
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
    border-bottom: 0.5px solid #e2e2e2;
  }
}
</style>
