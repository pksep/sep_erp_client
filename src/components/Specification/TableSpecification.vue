<template>
  <div class="table-yui-kit__border">
    <table class="table-yui-kit">
      <thead class="table-yui-kit__thead">
        <tr class="table-yui-kit__tr">
          <th class="table-yui-kit__th colored">№</th>
          <th class="table-yui-kit__th colored">Артикул</th>
          <th class="table-yui-kit__th colored">Наименование</th>
          <th class="table-yui-kit__th colored">Ед.</th>
          <th class="table-yui-kit__th colored">Кол-вл</th>
        </tr>
      </thead>
      <template
        v-for="columns of props.tableSpecification"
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
        <tbody>
          <tr
            v-for="(prop, inx) in columns.props"
            class="table-yui-kit__tr"
            :key="prop.id"
            @click="column.clickFn(prop.id)"
          >
            <td class="table-yui-kit__td">{{ inx + 1 }}</td>
            <td class="table-yui-kit__td">{{ prop.designation }}</td>
            <td class="table-yui-kit__td">{{ prop.name }}</td>
            <td class="table-yui-kit__td">
              <template v-for="(unit, index) in units" :key="unit">
                <span v-if="prop.units === index"> {{ unit[prop.units] }}</span>
              </template>
            </td>
            <td class="table-yui-kit__td table-yui-kit__td-center">
              {{ prop.quantity }}
            </td>
          </tr>
        </tbody>
      </template>
    </table>
  </div>
</template>
<script setup lang="ts">
import { random } from 'lodash';
import { reactive } from 'vue';
import type { ISpecificationProps } from '@/components/Specification/interfaces/interfaces';

const props = withDefaults(defineProps<ISpecificationProps>(), {
  tableSpecification: () => []
});

const state = reactive({
  parametrs_detal: null,
  detalModalKey: random(1, 999),
  cbedModalKey: random(1, 999),
  parametrs_cbed: null,
  material_key: random(1, 999),
  material_id: null
});

const units = ['шт', 'л', 'кг', 'м', 'м.куб'];

const openCbed = id => {
  if (!id) return false;
  state.cbedModalKey = random(1, 999);
  state.parametrs_cbed = id;
};

const openDetal = id => {
  if (!id) return false;
  state.parametrs_detal = id;
  state.detalModalKey = random(1, 999);
};

const openMaterial = id => {
  state.material_key = random(1, 999);
  state.material_id = id;
};

defineExpose({
  detal: openDetal,
  cbed: openCbed,
  material: openMaterial
});
</script>

<style scoped>
.table-specification__colored-th {
  /* color: #77a6ff; */
  color: var(--text-blue);
  font-weight: bold;
}

div.table-yui-kit__border {
  margin-top: 12px;
  overflow: clip !important;
  width: 31.5vw;
}

table.table-yui-kit {
  border: initial;
  margin-top: 0;
  font-size: 14px;
  /* table-layout: fixed;*/
}

table.table-yui-kit th.table-yui-kit__th {
  height: 50px;
}

table.table-yui-kit th.table-yui-kit__th.colored {
  height: 66px;
}
</style>
