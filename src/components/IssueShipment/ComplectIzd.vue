<template>
  <div v-if="props.show">
    <h3>Комплектация изделия</h3>
    <table>
      <tr>
        <th>№</th>
        <th>Артикул</th>
        <th>Наименование СБ или детали</th>
        <th>Кол-во</th>
      </tr>
      <tr
        v-for="(obj, inx) of props.list_cbed_detal"
        :key="obj.obj?.id"
        class="td-row"
      >
        <td class="center">{{ inx + 1 }}</td>
        <td>{{ obj.obj?.articl }}</td>
        <td>{{ obj.obj?.name }}</td>
        <td class="center">
          <input
            type="text"
            :value="obj.kol"
            class="input_kol center"
            disabled
          />
        </td>
      </tr>
    </table>
  </div>
</template>

<script setup lang="ts">
import { IComplectIzdProps } from '@/components/IssueShipment/interfaces/interfaces';

const props = withDefaults(defineProps<IComplectIzdProps>(), {
  list_cbed_detal: () => [],
  show: false
});
</script>
