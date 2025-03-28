<template>
  <div class="main_container__table-content-history" @scroll="callPagination">
    <h3>История изменений</h3>
    <table>
      <thead>
        <tr>
          <th>№</th>
          <th v-if="props.typeObject !== EntityTypes.material">Обозначение</th>
          <th>Название</th>
          <th>Ответственный</th>
          <th>Было</th>
          <th>Стало</th>
          <th>Дата и Время изменения</th>
          <th>Тип сущности</th>
        </tr>

        <tr>
          <td colspan="7">
            <Search
              :placeholder="'Поиск по наименованию'"
              @unmount="keySearch"
            />
          </td>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(item, key) of state.getRevisions" :key="key">
          <td class="center">{{ key + 1 }}</td>
          <td v-if="props.typeObject !== EntityTypes.material">
            {{ item.articl || item.designation || '-' }}
          </td>
          <td>{{ item.name }}</td>
          <td class="center">{{ getUserLogin(item.user_id) }}</td>
          <td class="center">{{ item.last_count }}</td>
          <td class="center">{{ item.new_count }}</td>
          <td class="center" v-html="getTimer(item.createdAt)"></td>
          <td class="center">
            {{
              $tt(`entityNames.${state?.selectedObject || EntityTypes.product}`)
            }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { reactive, onMounted, computed, watch } from 'vue';
import { useUsersStore } from '@/stores/users';
import { handleScroll } from '@/utils/pagination';
import { ITableRevisionProps } from '@/components/Sclad/Revision/interfaces/interfaces';
import { EntityTypes, getReversDate } from '@sep-erp-server/zod-shared';
import { useScladStore } from '@/stores/sclad';
import { useRoute } from 'vue-router';

const scladStore = useScladStore();
const usersStore = useUsersStore();
const route = useRoute();
const props = withDefaults(defineProps<ITableRevisionProps>(), {});

const state = reactive({
  page: 0,
  isScrolling: false,
  searchString: '',
  isFirstLoad: true,
  loader: false,
  getRevisions: computed(() => scladStore.getRevisions),
  getRevisionCount: computed(() => scladStore.getRevisionCount),
  getUsers: computed(() => usersStore.getUsers),
  selectedObject: computed(() => currentObject())
});

watch(
  () => props.typeObject,
  async () => {
    if (route.params.entityType === 'null' || !state.isFirstLoad) {
      await clearAllData();
    }
    state.isFirstLoad = false;
  }
);

watch(
  () => props.selectedItemName,
  async newVal => {
    await keySearch(newVal);
  }
);

const getTimer = dateCreate => {
  const { date, time } = getReversDate(dateCreate);
  return `<strong>${date}</strong> <br> <small>${time}</small>`;
};

const currentObject = () => {
  return EntityTypes[props.typeObject];
};

const clearPaginationData = () => {
  scladStore.clearRevision();
  state.page = 0;
  state.searchString = '';
};

const keySearch = async key => {
  clearPaginationData();
  state.searchString = key;
  await updateData();
};

const updateData = async () => {
  await scladStore.fetchHistoryRevision({
    page: state.page,
    searchString: state.searchString,
    typeObject: props.typeObject
  });
};

const clearAllData = async () => {
  clearPaginationData();
  await updateData();
};

const paginationFetch = async () => {
  if (state.getRevisions.length) {
    state.page += 1;
    await updateData();
  }
};

const callPagination = event => {
  handleScroll({
    event,
    fetchFunction: paginationFetch,
    filesCount: state.getRevisionCount,
    allFilesLength: state.getRevisions.length,
    state: state,
    scrollElement: '.main_container__table-content-history',
    el: document
  });
};

const getUserLogin = user_id => {
  for (const user of state.getUsers) {
    if (user_id == user.id) return user.login;
  }

  return '-';
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;
});

defineExpose({
  clearAllData
});
</script>

<style scoped>
.main_container__table-content-history {
  min-width: 800px !important;
  height: 700px;
  overflow: auto;
  display: block;
}
</style>
