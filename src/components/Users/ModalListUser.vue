<template>
  <YModal :open="state.openModal" @close="closeModal" class="modal-list-user">
    <section class="modal-list-user__section">
      <h3 class="modal-list-user__section-title">Сотрудники</h3>
      <UserTableList @unmount-user-to-show="setUser" is-light />
      <YButton
        disabled
        size="small"
        class="modal-list-user__section-button-add"
        @click="returnUsers"
      >
        <template #left-icon>
          <YIcon name="plus" width="16" height="16" />
        </template>
        Добавить
      </YButton>
      <div v-if="state.userListArr.length" class="table-yui-kit__border">
        <table class="table-yui-kit">
          <thead class="table-yui-kit__thead">
            <tr class="table-yui-kit__tr">
              <th class="table-yui-kit__th colored" width="5%">№</th>
              <th class="table-yui-kit__th colored" width="90%">Логин</th>
              <th class="table-yui-kit__th colored" width="5%"></th>
            </tr>
          </thead>
          <tbody class="table-yui-kit__tbody">
            <tr
              v-for="(user, inx) in state.userListArr"
              :key="user.id"
              class="table-yui-kit__tr"
            >
              <td class="table-yui-kit__td">{{ inx + 1 }}</td>
              <td class="table-yui-kit__td">{{ user.login }}</td>
              <td class="table-yui-kit__td">
                <YButton type="ghost">
                  <YIcon name="delete-small" />
                </YButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
    <div class="modal-list-user__action-btns" v-if="!props.getOne">
      <YButton @click="closeModal" type="outline" size="medium"
        >Отменить</YButton
      >
      <YButton v-if="state.hasAcess" @click="response" size="medium">
        Добавить
      </YButton>
    </div>
    <Loader v-if="state.loader" />
  </YModal>
</template>
<script setup lang="ts">
/**
 * [TemplateDiscovery]:
 * Действия пользователей => Выбрать сотрудника
 * [DiscoveryConditions]:
 * Кликнул на "иконку плюсик рядом с Сотрудник" => "Выбрать сотрудника"
 */

// import { eSelectSpan } from '@sep-erp-server/zod-shared';
import UserTableList from '@/components/Users/UserTableList';
import { computed, onMounted, reactive } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useUsersStore } from '@/stores/users';
import type { IModalListUserProps } from '@/components/Users/interfaces/interfaces';

const usersStore = useUsersStore();
const authStore = useAuthStore();

const emits = defineEmits(['unmount', 'close']);
const props = withDefaults(defineProps<IModalListUserProps>(), {});

const state = reactive({
  selectUser: null,
  tr: null,
  loader: false,
  userId: 0,
  openModal: props.openModal,
  userListArr: [],
  getUsers: computed(() => usersStore.getUsers),
  hasAcess: computed(() =>
    authStore.hasRoleAccess('settings', 'changeEverything', 'employees', true)
  )
});
const setUser = (user, e) => {
  state.selectUser = user;
  // state.tr = eSelectSpan(state.tr, e);
};

const response = () => {
  emits('unmount', state.userListArr);
  state.openModal = false;
};

const addUserToList = () => {
  if (!state.selectUser) return 0;

  let check = true;
  for (const user of state.userListArr) {
    if (user.id == state.selectUser.id) check = false;
  }

  if (check) {
    state.userListArr.push({
      id: state.selectUser.id,
      login: state.selectUser.login,
      tabel: state.selectUser.tabel
    });
  }
};
const returnOneUser = () => {
  if (!state.selectUser) return 0;

  emits('unmount', state.selectUser);
  state.openModal = false;
};

const returnUsers = (): void => {
  if (props.getOne) {
    returnOneUser();
    return;
  }
  addUserToList();
};

const closeModal = () => {
  state.openModal = false;

  setTimeout(() => {
    emits('close');
  }, 100);
};

onMounted(async () => {
  state.loader = true;
  await usersStore.getAllUsers({ light: true, checked_caсhе: false });
  state.loader = false;

  state.openModal = props.openModal;

  if (props.usersList && props.usersList?.length) {
    state.userListArr = props.usersList;
    return;
  }
  state.userListArr = state.getUsers.filter(
    item => item.initial === props.userInitial
  );
});
</script>

<style scoped>
.modal-yui-kit {
  min-height: 100vh;
  display: grid;
  width: 40%;
  padding: 30px;
  overflow-x: hidden;
}

.modal-list-user__section {
  display: grid;
  gap: 15px;
  padding: 30px;
}

.modal-list-user__section-title {
  color: var(--black);
  margin: 0;
  font-size: 20px;
  font-weight: bold;
}

.modal-list-user__section-button-add {
  justify-self: end;
}

.modal-list-user__action-btns {
  --shadow2: 0px 0px 22px 0px #00000012;
  display: grid;
  border: none;
  place-content: center;
  grid-auto-flow: column;
  position: absolute;
  bottom: 30px;
  left: 30px;
  right: 30px;
  background: var(--white);
  box-shadow: var(--shadow2);
  padding: 15px;
  margin-top: 30px;
  margin-left: 30px;
  margin-right: 30px;
  gap: 20px;
}

table.table-yui-kit {
  width: 100%;
  border: none;
  margin-top: 0;
  & th.table-yui-kit__th,
  td.table-yui-kit__td {
    font-size: 14px;
  }
}
</style>
