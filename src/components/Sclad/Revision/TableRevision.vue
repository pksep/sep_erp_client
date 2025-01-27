<template>
  <div
    class="main_container__table-content-history"
    @scroll="callPagination"
    data-testid="TableRevision-main-container"
  >
    <h3 data-testid="TableRevision-history-title">История изменений</h3>
    <table data-testid="TableRevision-table">
      <thead>
        <tr>
          <th data-testid="TableRevision-th-number">№</th>
          <th
            v-if="props.typeObject !== EntityTypes.material"
            data-testid="TableRevision-th-designation"
          >
            Обозначение
          </th>
          <th data-testid="TableRevision-th-name">Название</th>
          <th data-testid="TableRevision-th-responsible">Ответственный</th>
          <th data-testid="TableRevision-th-was">Было</th>
          <th data-testid="TableRevision-th-became">Стало</th>
          <th data-testid="TableRevision-th-date-time">
            Дата и Время изменения
          </th>
          <th data-testid="TableRevision-th-entity-type">Тип сущности</th>
        </tr>

        <tr>
          <td colspan="7" data-testid="TableRevision-search-row">
            <Search
              :placeholder="'Поиск по Наименованию'"
              @unmount="keySearch"
              data-testid="TableRevision-search-input"
            />
          </td>
        </tr>
      </thead>

      <tbody>
        <tr
          v-for="(item, key) of state.getRevisions"
          :key="key"
          data-testid="TableRevision-row"
        >
          <td class="center" data-testid="TableRevision-td-number">
            {{ key + 1 }}
          </td>
          <td
            v-if="props.typeObject !== EntityTypes.material"
            data-testid="TableRevision-td-designation"
          >
            {{ item.articl || item.designation || '-' }}
          </td>
          <td data-testid="TableRevision-td-name">{{ item.name }}</td>
          <td class="center" data-testid="TableRevision-td-responsible">
            {{ getUserLogin(item.user_id) }}
          </td>
          <td class="center" data-testid="TableRevision-td-was">
            {{ item.last_count }}
          </td>
          <td class="center" data-testid="TableRevision-td-became">
            {{ item.new_count }}
          </td>
          <td
            class="center"
            v-html="getTimer(item.createdAt)"
            data-testid="TableRevision-td-date-time"
          ></td>
          <td class="center" data-testid="TableRevision-td-entity-type">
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
