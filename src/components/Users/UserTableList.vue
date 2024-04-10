<template>
  <div>
    <div class="type-issue">
      <span @click="switchIsArchiveUsersHandle">{{
        isArchiveUsers
          ? 'Архив: ' + getUsersCount
          : 'Активные пользователи: ' + getUsersCount
      }}</span>
    </div>
    <div class="scroll-table" style="height: 450px">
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
          v-for="user in getUsersPaginate"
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

    <Loader v-if="loader" />
  </div>
</template>
<script>
import { eSelectSpan } from '@/js/methods';
import { handleScroll } from '../../js/pagination';
import { mapGetters, mapActions, mapMutations } from 'vuex';

export default {
  props: {
    //если переданы, то фильтруются юзеры только по этим id
    ids: {
      type: Array,
      default: () => []
    },
    //нужен ли рассширенный объект юзера
    isLight: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      isArchiveUsers: false,
      loader: false,

      //для пагинации
      isScrolling: false,
      currentPage: 1,
      searchStr: ''
    };
  },
  computed: mapGetters(['getUsersPaginate', 'getUserBan', 'getUsersCount']),
  methods: {
    ...mapActions(['getAllUsersPagination', 'getUserById']),
    ...mapMutations(['clearUsersFromPagination']),
    async switchIsArchiveUsersHandle() {
      this.loader = true;
      this.searchStr = '';
      this.currentPage = 1;
      this.clearUsersFromPagination();
      this.isArchiveUsers = !this.isArchiveUsers;
      this.$emit('unmount_switch_archive', this.isArchiveUsers);
      await this.fetchUsersWithPagination();
      this.loader = false;
    },
    async keySearch(str) {
      this.loader = true;
      this.searchStr = str;
      this.currentPage = 1;
      this.clearUsersFromPagination();
      await this.fetchUsersWithPagination();
      this.loader = false;
    },
    async getUsersAllFolder(user, e = null) {
      this.loader = true;
      this.span = eSelectSpan(this.span, e);
      const res = await this.getUserById(user.id);
      if (res) this.$emit('unmount_user_to_show', user);
      this.loader = false;
    },

    async fetchUsersWithPagination() {
      return this.getAllUsersPagination({
        light: this.isLight,
        searchSring: this.searchStr,
        ban: this.isArchiveUsers,
        page: this.currentPage,
        ids: this.ids
      });
    },

    async paginationFetch() {
      this.currentPage++;
      const res = await this.fetchUsersWithPagination();
      return res;
    },
    changeScroll(parametr) {
      this.isScrolling = parametr;
    },
    callPagination(event) {
      handleScroll(
        event,
        this.paginationFetch,
        this.getUsersCount,
        this.getUsersPaginate.length,
        this.changeScroll,
        this.isScrolling,
        '.scroll-table',
        this.$el
      );
    }
  },

  async mounted() {
    this.loader = true;
    const res = await this.fetchUsersWithPagination();
    if (res?.rows?.length) {
      const user = await this.getUserById(res.rows[0].id);
      this.$emit('unmount_user_to_show', user);
    }
    this.$el
      .querySelector('.scroll-table')
      .addEventListener('scroll', this.callPagination);
    this.loader = false;
  },
  beforeUnmount() {
    this.$el
      .querySelector('.scroll-table')
      .removeEventListener('scroll', this.callPagination);
  }
};
</script>
<style scoped></style>
