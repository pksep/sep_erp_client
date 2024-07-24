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
      <tr v-for="(item, key) of props.sort_revision" :key="key">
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

<script setup lang="ts">
import { getReversDate } from '@/js/';
import { reactive, onMounted, computed } from 'vue';
import { useUsersStore } from '@/stores/users';
import { ITableRevisionProps } from '@/components/Sclad/Revision/interfaces/interfaces';

const usersStore = useUsersStore();
const emits = defineEmits(['unmount']);

const props = withDefaults(defineProps<ITableRevisionProps>(), {
  type_object: ''
});

const state = reactive({
  getUsers: computed(() => usersStore.getUsers)
});

const getTimer = dateCreate => {
  const { date, time } = getReversDate(dateCreate);
  return `<strong>${date}</strong> <br> <small>${time}</small>`;
};

const keySearch = key => {
  emits('unmount', key);
};

const getUserLogin = user_id => {
  for (const user of state.getUsers) {
    if (user_id == user.id) return user.login;
  }

  return '-';
};

const isFabricNumber = () => {
  if (props.type_object === 'product') return true;
  return false;
};

const isArticl = () => {
  switch (props.type_object) {
    case 'cbed':
      return true;
    case 'detal':
      return true;
    case 'product':
      return true;
    default:
      return false;
  }
};

onMounted(async () => {
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
});
</script>

<style></style>
