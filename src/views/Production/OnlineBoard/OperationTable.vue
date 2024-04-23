<template>
  <div>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Заказано</th>
          <th :colspan="getMaxLengthOperation">Операция</th>
          <th>Время выполнения</th>
        </tr>
      </thead>
      <tbody v-for="(item, inx) of items" :key="inx">
        <tr>
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ item[objectKey]?.articl }}</td>
          <td class="center">{{ item[objectKey]?.name }}</td>
          <td class="center">{{ item.kolvo_shipments }}</td>
          <td
            v-for="(operation, operInx) of drawOperations(item)"
            :key="`oper_${operInx}`"
            class="center"
            :style="!operation && 'background:rgb(227 227 227);'"
          >
            <p v-if="!operation"></p>
            <p v-else>{{ operation.full_name }}</p>
          </td>
          <td class="center">-</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
});

const objectKey = computed(() => {
  return props.items.length && props.items[0].detal ? 'detal' : 'cbed';
});

const getOperations = item =>
  item[objectKey.value]?.techProcesses?.operations || [];

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = getOperations(item).length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const drawOperations = item => {
  const operations = getOperations(item);
  const differenseSize = getMaxLengthOperation.value - operations.length;
  if (differenseSize) {
    const generateEmptyOperation = new Array(differenseSize).fill(0);
    return operations.concat(generateEmptyOperation);
  }

  return operations;
};
</script>

<style scoped>
table {
  width: 100%;
}
</style>
