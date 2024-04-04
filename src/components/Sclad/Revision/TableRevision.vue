<template>
  <div class="table_content">
    <h3>История изменений</h3>
    <table>
      <tr>
        <th>№</th>
        <th v-if="isFabricNumber()">Заводской номер</th>
        <th v-if="isArticl()">Обозначение</th>
        <th>Название</th>
        <th>Ответственный</th>
        <th>Было</th>
        <th>Стало</th>
        <th>Дата и Время изменения</th>
      </tr>
      <tr>
        <td colspan="6">
          <Search :placeholder="'Поиск по Наименованию'" @unmount="keySearch" />
        </td>
      </tr>
      <tr v-for="(item, key) of sort_revision" :key="key">
        <td class="center">{{ key + 1 }}</td>
        <td v-if="isFabricNumber()">{{ item.fabric_number }}</td>
        <td v-if="isArticl()">{{ item.articl }}</td>
        <td>{{ item.name }}</td>
        <td class="center">{{ getUserLogin(item.user_id) }}</td>
        <td class="center">{{ item.last_count }}</td>
        <td class="center">{{ item.new_count }}</td>
        <td class="center" v-html="getTimer(item.createdAt)"></td>
      </tr>
    </table>
  </div>
</template>

<script>
import { getReversDate } from '@/js/';
import { mapActions, mapGetters } from 'vuex';

export default {
  props: {
    sort_revision: [],
    type_object: {
      type: String,
      default: ''
    }
  },
  computed: mapGetters(['getUsers']),
  methods: {
    ...mapActions(['getAllUsers']),
    getTimer(dateCreate) {
      const { date, time } = getReversDate(dateCreate);
      return `<strong>${date}</strong> <br> <small>${time}</small>`;
    },
    keySearch(key) {
      this.$emit('unmount', key);
    },
    getUserLogin(user_id) {
      for (const user of this.getUsers) {
        if (user_id == user.id) return user.login;
      }

      return '-';
    },
    isFabricNumber() {
      if (this.$props.type_object === 'product') return true;
      return false;
    },
    isArticl() {
      switch (this.$props.type_object) {
        case 'cbed':
          return true;
        case 'detal':
          return true;
        case 'product':
          return true;
        default:
          return false;
      }
    }
  },
  async mounted() {
    await this.getAllUsers({ light: true, checked_caсhе: false });
  }
};
</script>

<style></style>
