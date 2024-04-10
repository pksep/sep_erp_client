<template>
  <div class="action-body">
    <table>
      <thead class="fixed_table_10">
        <th>Дата и Время</th>
        <th>Инициатор</th>
        <th>Тип объекта</th>
        <th>Действие</th>
      </thead>
      <tbody>
        <tr
          class="td-row"
          v-for="item of actions"
          :key="item.id"
          @click="showAction(item)"
        >
          <td class="center">
            {{ new Date(item.createdAt).toLocaleString('ru-RU') }}
          </td>
          <td class="center">{{ item?.user?.login }}</td>
          <td class="center">{{ typeObjectsHandle(item) }}</td>
          <td
            class="center action-description"
            v-html="formatForTable(item.action)"
          ></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { formatForTable } from './js/methods';

export default {
  props: {
    actions: Array,
    typeObjects: Object
  },
  data() {
    return {};
  },
  methods: {
    typeObjectsHandle({ type_object }) {
      return Object.assign(this.typeObjects)[type_object];
    },
    showAction(item) {
      console.log(item);
    },
    formatForTable(actions) {
      return formatForTable(actions);
    }
  }
};
</script>

<style>
.action-body {
  width: 80%;
}
.action-body > table {
  width: 100%;
  margin-top: 0px;
}
.action-body > table * {
  font-size: 16px;
}
.action-body .action-description > p {
  margin: 0px !important;
  padding: 0px;
  text-align: start;
}
</style>
