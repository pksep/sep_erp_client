<template>
  <div>
    <div class="type-issue">
      <span @click="switchIsArchiveUsersHandle">{{
        state.isArchiveUsers
          ? 'Архив: ' + state.getUsersCount
          : 'Активные пользователи: ' + state.getUsersCount
      }}</span>
    </div>
    <div class="scroll-table" style="height: 450px" ref="scrollTable">
      <table>
        <tr>
          <th>Табельный номер</th>
          <th>Должность</th>
          <th style="width: 300px">Инициалы</th>
        </tr>
        <tr>
          <td colspan="3">
            <Search
              :placeholder="'Поиск по Инициалам и Табелю'"
              @unmount="keySearch"
            />
          </td>
        </tr>
        <tr
          class="td-row"
          v-for="user in state.getUsersPaginate"
          :key="user"
          @click="e => getUsersAllFolder(user, e.target.parentElement)"
        >
          <td class="tabel-td">{{ user.tabel }}</td>
          <td>{{ user.role ? user.role.description : '' }}</td>
          <td class="center_align">
            {{ user.initial }}
          </td>
        </tr>
        <tr class="td-row">
          <td style="height: 10px"></td>
          <td></td>
          <td></td>
        </tr>
      </table>
    </div>

    <Loader v-if="state.loader" />
  </div>
</template>
<script setup>
import { eSelectSpan } from '@/js/methods';
import { handleScroll } from '../../js/pagination';

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';
import { useStore } from 'vuex';

const props = defineProps({
  ids: {
    type: Array,
    default: () => []
  },
  isLight: {
    type: Boolean,
    default: true
  }
});
const store = useStore();
const emits = defineEmits(['unmount_switch_archive', 'unmount_user_to_show']);

const state = reactive({
  isArchiveUsers: false,
  loader: false,
  //для пагинации
  isScrolling: false,
  currentPage: 1,
  searchStr: '',
  span: null,
  getUsersPaginate: computed(() => store.getters.getUsersPaginate),
  getUserBan: computed(() => store.getters.getUserBan),
  getUsersCount: computed(() => store.getters.getUsersCount)
});

const scrollTable = ref(null);

const switchIsArchiveUsersHandle = async () => {
  state.loader = true;
  state.searchStr = '';
  state.currentPage = 1;
  store.commit('clearUsersFromPagination');
  state.isArchiveUsers = !state.isArchiveUsers;
  emits('unmount_switch_archive', state.isArchiveUsers);
  await fetchUsersWithPagination();
  state.loader = false;
};
const keySearch = async str => {
  state.loader = true;
  state.searchStr = str;
  state.currentPage = 1;
  store.commit('clearUsersFromPagination');
  await fetchUsersWithPagination();
  state.loader = false;
};
const getUsersAllFolder = async (user, e = null) => {
  state.loader = true;
  state.span = eSelectSpan(state.span, e);
  const res = await store.dispatch('getUserById', user.id);
  if (res) emits('unmount_user_to_show', user);
  state.loader = false;
};

const fetchUsersWithPagination = async () => {
  const res = await store.dispatch('getAllUsersPagination', {
    light: props.isLight,
    searchSring: state.searchStr,
    ban: state.isArchiveUsers,
    page: state.currentPage,
    ids: props.ids
  });

  return res;
};

const paginationFetch = async () => {
  state.currentPage++;
  const res = await fetchUsersWithPagination();
  return res;
};
const changeScroll = parametr => {
  state.isScrolling = parametr;
};
const callPagination = event => {
  handleScroll(
    event,
    paginationFetch,
    state.getUsersCount,
    state.getUsersPaginate.length,
    changeScroll,
    state.isScrolling,
    '.scroll-table',
    scrollTable
  );
};

onMounted(async () => {
  state.loader = true;
  const res = await fetchUsersWithPagination();
  if (res?.rows?.length) {
    const user = await store.dispatch('getUserById', res.rows[0].id);
    emits('unmount_user_to_show', user);
  }
  if (scrollTable.value) {
    scrollTable.value.addEventListener('scroll', callPagination);
  }
  state.loader = false;
});
onUnmounted(() => {
  if (scrollTable.value) {
    scrollTable.value.removeEventListener('scroll', callPagination);
  }
});
</script>
<style scoped></style>
