<template>
  <div class="right-menu-modal">
    <div :class="destroyModalLeft" @click="destroyModalF('unmount')"></div>
    <div :class="destroyModalRight">
      <div :style="hiddens">
        <h3>Выбрать сотрудника</h3>
        <!-- <div class="scroll-table" style="height: 690px; width: 99%">
          <table>
            <tr>
              <th style="width: 10%">Табельный номер</th>
              <th style="width: 40%">Должность</th>
              <th style="width: 50%">Инициалы</th>
            </tr>
            <tr
              class="td-row"
              v-for="user in getUsers"
              :key="user"
              @click="e => setUser(user, e.target.parentElement)"
            >
              <td class="tabel-td">{{ user.tabel }}</td>
              <td>{{ user.role ? user.role.description : '' }}</td>
              <td>{{ user.initial }}</td>
            </tr>
          </table>
        </div> -->
        <UserTableList @unmount_user_to_show="setUser" />
        <div class="btn-control">
          <button
            class="btn-add btn-small"
            v-if="!get_one"
            @click="addUserToList"
          >
            Выбрать
          </button>
          <button
            class="btn-add btn-small"
            v-if="get_one"
            @click="returnOneUser"
          >
            Выбрать
          </button>
        </div>

        <div v-if="userListArr.length">
          <table>
            <tr v-for="(user, inx) in userListArr" :key="user">
              <th>{{ inx + 1 }}</th>
              <th>{{ user.login }}</th>
              <th class="delete_span" @click="deleteUser(user)">удалить</th>
            </tr>
          </table>
        </div>

        <div class="container__out-btn-control">
          <div
            class="btn-control out-btn-control"
            style="margin-top: 100px"
            v-if="!get_one"
          >
            <button class="btn-status" @click="destroyModalF">Отменить</button>
            <button class="btn-status btn-black" @click="response">
              Сохранить
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
  <Loader v-if="loader" />
</template>
<script>
import MixModal from '@/mixins/mixmodal';
import { eSelectSpan } from '@/js/methods';
import UserTableList from './UserTableList.vue';
import { mapActions, mapGetters, mapMutations } from 'vuex';

export default {
  props: ['usersList', 'get_one'],
  data() {
    return {
      selectUser: null,
      tr: null,
      loader: false,

      userListArr: []
    };
  },
  mixins: [MixModal],
  components: { UserTableList },
  computed: mapGetters(['getUsers']),
  methods: {
    ...mapMutations(['clearUsers']),
    ...mapActions(['getAllUsers']),
    setUser(user, e) {
      this.selectUser = user;
      this.tr = eSelectSpan(this.tr, e);
    },
    response() {
      this.$emit('unmount', this.userListArr);
      this.destroyModalF();
    },
    addUserToList() {
      if (!this.selectUser) return 0;

      let check = true;
      for (const user of this.userListArr) {
        if (user.id == this.selectUser.id) check = false;
      }

      if (check) {
        this.userListArr.push({
          id: this.selectUser.id,
          login: this.selectUser.login,
          tabel: this.selectUser.tabel
        });
      }
    },
    returnOneUser() {
      if (!this.selectUser) return 0;

      this.$emit('unmount', this.selectUser);
      return this.destroyModalF();
    },
    deleteUser(user) {
      this.userListArr = this.userListArr.filter(u => u.id != user.id);
    }
  },
  async mounted() {
    this.loader = true;
    await this.getAllUsers({ light: true, checked_caсhе: false });
    this.loader = false;

    if (this.$props.usersList && this.$props.usersList.length)
      this.userListArr = this.$props.usersList;
  }
};
</script>

<style scoped>
textarea {
  height: 130px;
}
table td:first-child {
  text-align: center;
}
</style>
