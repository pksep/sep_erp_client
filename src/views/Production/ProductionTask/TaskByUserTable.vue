<template>
  <div>
    <table>
      <thead>
        <th>Табельный номер</th>
        <th>ФИО</th>
        <th>Кол-во позиций</th>
        <th>Необходимое ВРЕМЯ на ПЗ</th>
        <th>Смотреть ПЗ</th>
      </thead>
      <tbody>
        <tr v-for="(user, inx) of props.userPositions" :key="inx">
          <td class="center">
            {{ user.tabel }}
          </td>
          <td class="center">
            {{ user.login }}
          </td>
          <td class="center">{{ user.positionLength }}</td>
          <td class="center"></td>
          <td class="center"></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';

const props = defineProps({
  userPositions: {
    type: Array,
    default: () => []
  }
});

onMounted(() => console.log('props.employees: ', props.userPositions));
</script>
