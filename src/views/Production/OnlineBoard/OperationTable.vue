<template>
  <div>
    <table>
      <thead class="fixed_table_85">
        <tr>
          <th>№</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Заказано</th>
          <th :colspan="getMaxLengthOperation">Операции</th>
          <th>Время выполнения</th>
        </tr>
      </thead>
      <tbody v-for="(item, inx) of items" :key="inx">
        <tr class="td-row" @click="e => console.log(item)">
          <td class="center">{{ inx + 1 }}</td>
          <td class="center">{{ item.entity?.articl }}</td>
          <td class="center">{{ item.entity?.name }}</td>
          <td class="center">{{ item.actualCount }}</td>
          <td
            v-for="(operation, operInx) of drawOperations(item)"
            :key="`oper_${operInx}`"
            class="center"
            :style="{
              background: !operation && 'rgb(227 227 227',
              border: operation?.selected && '6px solid rgb(0 85 255 / 75%)'
            }"
            :class="
              'center ' +
              (operation.markCreated >= item.actualCount
                ? 'success_operation'
                : 'work_operation')
            "
          >
            <p v-if="!operation"></p>
            <div v-else>
              <p>
                <strong>
                  {{ operation.full_name }}
                </strong>
              </p>
              <span>{{ operation.markCreated }} из {{ item.actualCount }}</span>
            </div>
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

const getMaxLengthOperation = computed(() => {
  let maxSize = 1;
  for (const item of props.items) {
    const size = item.operations.length;
    if (maxSize < size) maxSize = size;
  }

  return maxSize;
});

const drawOperations = ({ operations }) => {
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
