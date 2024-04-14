<template>
  <div>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Дата</th>
          <th>ПЗ на сборку/металлообработку</th>
          <th>Общее время выполнения ПЗ, мин./часы</th>
          <th>Общий % выполнения ПЗ</th>
          <th>Дата выполнения</th>
          <th>Статус</th>
          <!-- Действующее не действующее  -->
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, inx) of items" :key="inx">
          <td>{{ inx + 1 }}</td>
          <td>{{ item }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
defineProps({
  items: {
    type: Array,
    default: () => []
  }
});
</script>
