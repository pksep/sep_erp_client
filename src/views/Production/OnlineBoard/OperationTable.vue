<template>
  <div>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th>Артикул</th>
          <th>Наименование</th>
          <th>Заказано</th>
          <th>Операция</th>
          <th>Время выполнения</th>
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

<style scoped>
table {
  width: 100%;
}
</style>
